import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  REFERENCE_RANGES,
  averageFromPosts,
  engagementRateByFollowers,
  engagementRateByReach,
  formatFormulaLine,
  formatRatePercent,
  matchReferenceTier,
  parseFollowers,
  parseOptionalReach,
  parseRequiredNonNegative,
  type FieldErrors,
  type PostRow,
} from "@/lib/engagementRate";
import { cn } from "@/lib/utils";

type InputMode = "averages" | "posts";

type ResultState = {
  followers: number;
  averageLikes: number;
  averageComments: number;
  byFollowers: number;
  byFollowersFormula: string;
  reach?: number;
  byReach?: number;
  byReachFormula?: string;
};

const EMPTY_POSTS: PostRow[] = Array.from({ length: 12 }, () => ({ likes: "", comments: "" }));

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-xs text-red-600" role="alert">
      {message}
    </p>
  );
}

export function EngagementRateCalculator() {
  const [mode, setMode] = useState<InputMode>("averages");
  const [followers, setFollowers] = useState("");
  const [averageLikes, setAverageLikes] = useState("");
  const [averageComments, setAverageComments] = useState("");
  const [reach, setReach] = useState("");
  const [posts, setPosts] = useState<PostRow[]>(EMPTY_POSTS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<ResultState | null>(null);

  const matchedTier = useMemo(
    () => (result ? matchReferenceTier(result.followers) : null),
    [result],
  );

  const updatePost = (index: number, key: keyof PostRow, value: string) => {
    setPosts((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  };

  const applyPostAverages = () => {
    const avg = averageFromPosts(posts);
    if (!avg) return;
    setAverageLikes(String(Number(avg.averageLikes.toFixed(4))));
    setAverageComments(String(Number(avg.averageComments.toFixed(4))));
  };

  const onModeChange = (next: string) => {
    const m = next === "posts" ? "posts" : "averages";
    setMode(m);
    if (m === "posts") {
      // Keep existing averages visible; posts mode will overwrite on calculate.
    } else {
      applyPostAverages();
    }
  };

  const handleCalculate = () => {
    const nextErrors: FieldErrors = {};
    const followersParsed = parseFollowers(followers);
    if (followersParsed.error) nextErrors.followers = followersParsed.error;

    let likesValue: number | undefined;
    let commentsValue: number | undefined;

    if (mode === "posts") {
      const avg = averageFromPosts(posts);
      if (!avg) {
        nextErrors.posts =
          "Enter likes (and optional comments) for at least one recent post. Numbers only; negatives are not allowed.";
      } else {
        likesValue = avg.averageLikes;
        commentsValue = avg.averageComments;
        setAverageLikes(String(Number(avg.averageLikes.toFixed(4))));
        setAverageComments(String(Number(avg.averageComments.toFixed(4))));
      }
    } else {
      const likesParsed = parseRequiredNonNegative(averageLikes, "Average likes");
      const commentsParsed = parseRequiredNonNegative(averageComments, "Average comments");
      if (likesParsed.error) nextErrors.averageLikes = likesParsed.error;
      if (commentsParsed.error) nextErrors.averageComments = commentsParsed.error;
      likesValue = likesParsed.value;
      commentsValue = commentsParsed.value;
    }

    const reachParsed = parseOptionalReach(reach);
    if (reachParsed.error) nextErrors.reach = reachParsed.error;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      return;
    }

    const f = followersParsed.value!;
    const likes = likesValue!;
    const comments = commentsValue!;
    const byFollowers = engagementRateByFollowers(likes, comments, f);
    const next: ResultState = {
      followers: f,
      averageLikes: likes,
      averageComments: comments,
      byFollowers,
      byFollowersFormula: formatFormulaLine(likes, comments, f, byFollowers),
    };
    if (reachParsed.value != null) {
      const byReach = engagementRateByReach(likes, comments, reachParsed.value);
      next.reach = reachParsed.value;
      next.byReach = byReach;
      next.byReachFormula = formatFormulaLine(likes, comments, reachParsed.value, byReach);
    }
    setResult(next);
  };

  const handleReset = () => {
    setMode("averages");
    setFollowers("");
    setAverageLikes("");
    setAverageComments("");
    setReach("");
    setPosts(EMPTY_POSTS);
    setErrors({});
    setResult(null);
  };

  return (
    <div className="mx-auto w-full max-w-xl text-left">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <Tabs value={mode} onValueChange={onModeChange}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="averages">Averages</TabsTrigger>
            <TabsTrigger value="posts">Up to 12 posts</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="er-followers" className="mb-1.5 block text-sm font-semibold">
              Followers <span className="font-normal text-muted">(required)</span>
            </label>
            <Input
              id="er-followers"
              inputMode="decimal"
              value={followers}
              onChange={(e) => setFollowers(e.target.value)}
              placeholder="e.g. 12000"
              aria-invalid={Boolean(errors.followers)}
              aria-describedby={errors.followers ? "er-followers-error" : undefined}
            />
            <FieldError id="er-followers-error" message={errors.followers} />
          </div>

          {mode === "averages" ? (
            <>
              <div>
                <label htmlFor="er-likes" className="mb-1.5 block text-sm font-semibold">
                  Average likes per post <span className="font-normal text-muted">(required)</span>
                </label>
                <Input
                  id="er-likes"
                  inputMode="decimal"
                  value={averageLikes}
                  onChange={(e) => setAverageLikes(e.target.value)}
                  placeholder="e.g. 300"
                  aria-invalid={Boolean(errors.averageLikes)}
                  aria-describedby={errors.averageLikes ? "er-likes-error" : undefined}
                />
                <FieldError id="er-likes-error" message={errors.averageLikes} />
              </div>
              <div>
                <label htmlFor="er-comments" className="mb-1.5 block text-sm font-semibold">
                  Average comments per post{" "}
                  <span className="font-normal text-muted">(required)</span>
                </label>
                <Input
                  id="er-comments"
                  inputMode="decimal"
                  value={averageComments}
                  onChange={(e) => setAverageComments(e.target.value)}
                  placeholder="e.g. 12"
                  aria-invalid={Boolean(errors.averageComments)}
                  aria-describedby={errors.averageComments ? "er-comments-error" : undefined}
                />
                <FieldError id="er-comments-error" message={errors.averageComments} />
              </div>
            </>
          ) : (
            <div>
              <p className="mb-2 text-sm font-semibold">Recent posts (optional rows)</p>
              <p className="mb-3 text-xs text-muted">
                Enter likes and comments for up to 12 posts. Empty rows are skipped; averages fill
                the likes/comments fields automatically when you calculate.
              </p>
              <div className="max-h-64 overflow-auto rounded-xl border border-border">
                <table className="w-full min-w-[280px] text-left text-sm">
                  <thead className="sticky top-0 bg-card">
                    <tr className="border-b border-border text-xs text-muted">
                      <th className="px-3 py-2 font-semibold">#</th>
                      <th className="px-3 py-2 font-semibold">Likes</th>
                      <th className="px-3 py-2 font-semibold">Comments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((row, index) => (
                      <tr key={index} className="border-b border-border/70 last:border-0">
                        <td className="px-3 py-1.5 text-muted">{index + 1}</td>
                        <td className="px-2 py-1.5">
                          <Input
                            inputMode="decimal"
                            value={row.likes}
                            onChange={(e) => updatePost(index, "likes", e.target.value)}
                            className="h-9"
                            aria-label={`Post ${index + 1} likes`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            inputMode="decimal"
                            value={row.comments}
                            onChange={(e) => updatePost(index, "comments", e.target.value)}
                            className="h-9"
                            aria-label={`Post ${index + 1} comments`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <FieldError id="er-posts-error" message={errors.posts} />
            </div>
          )}

          <div>
            <label htmlFor="er-reach" className="mb-1.5 block text-sm font-semibold">
              Reach <span className="font-normal text-muted">(optional · Insights)</span>
            </label>
            <Input
              id="er-reach"
              inputMode="decimal"
              value={reach}
              onChange={(e) => setReach(e.target.value)}
              placeholder="e.g. 8500"
              aria-invalid={Boolean(errors.reach)}
              aria-describedby={errors.reach ? "er-reach-error" : undefined}
            />
            <FieldError id="er-reach-error" message={errors.reach} />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="button" size="lg" onClick={handleCalculate}>
              Calculate
            </Button>
            <Button type="button" size="lg" variant="secondary" onClick={handleReset}>
              Reset
            </Button>
          </div>

          <p className="text-xs text-muted">
            Free · No login · Nothing uploaded — every number stays in your browser.
          </p>
        </div>
      </div>

      {result ? (
        <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div>
            <p className="text-sm font-semibold text-muted">By followers</p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-primary">
              {formatRatePercent(result.byFollowers)}
            </p>
            <p className="mt-2 text-sm text-muted">{result.byFollowersFormula}</p>
          </div>
          {result.byReach != null && result.byReachFormula ? (
            <div>
              <p className="text-sm font-semibold text-muted">By reach</p>
              <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-primary">
                {formatRatePercent(result.byReach)}
              </p>
              <p className="mt-2 text-sm text-muted">{result.byReachFormula}</p>
            </div>
          ) : null}

          <div>
            <h2 className="font-display text-lg font-bold">Reference range</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[320px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-border/20 text-xs text-muted">
                    <th className="px-3 py-2 font-semibold">Account size</th>
                    <th className="px-3 py-2 font-semibold">Followers</th>
                    <th className="px-3 py-2 font-semibold">Reference range</th>
                  </tr>
                </thead>
                <tbody>
                  {REFERENCE_RANGES.map((row) => {
                    const active = matchedTier === row.tier;
                    return (
                      <tr
                        key={row.tier}
                        className={cn(
                          "border-b border-border/70 last:border-0",
                          active && "bg-primary/10 font-semibold text-foreground",
                        )}
                      >
                        <td className="px-3 py-2">{row.label}</td>
                        <td className="px-3 py-2">{row.followers}</td>
                        <td className="px-3 py-2">{row.range}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
