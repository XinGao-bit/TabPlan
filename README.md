# TabPlan

**Continuation-Aware Trajectory Commitment for Autonomous Driving via Frozen Tabular Foundation Models**

Beijing Institute of Technology · Nanyang Technological University

**Paper submission is in progress. We will open-source the full codebase soon.**

论文正在投稿中，全部代码将于近期开源。

[**Watch the synchronized comparisons**](https://xingao-bit.github.io/TabPlan/) · [中文主页](https://xingao-bit.github.io/TabPlan/?lang=zh)

A planner can propose several plausible paths for the next few seconds. TabPlan uses driving experience from other cities to decide when to keep the planner’s first choice and when to take a different path. It leaves the underlying planner unchanged.

[![In Singapore, the original planner and CatBoost point right of the island while TabPlan follows the left-turn lane.](media/singapore-turn.webp)](https://xingao-bit.github.io/TabPlan/#singapore-turn)

**Left to right**  Original planner · CatBoost (BH-CB) · TabPlan

## Selected scenes

Each video uses one front-camera recording. The colored paths show the four-second plans chosen at the decision frame. The clip holds that frame briefly, then continues along the recorded drive. Use the project page to scrub all three views together and compare the paths from above.

| City | Driving decision | Base planner | Clip |
|---|---|---|---|
| Singapore | [Following the left-turn lane](https://xingao-bit.github.io/TabPlan/#singapore-turn) | ChainFlow-VLA S2 | [MP4](media/singapore-turn.mp4) |
| Las Vegas | [Leaving room in traffic](https://xingao-bit.github.io/TabPlan/#las-vegas-traffic) | GTRS-DP | [MP4](media/las-vegas-traffic.mp4) |
| Pittsburgh | [Making the turn](https://xingao-bit.github.io/TabPlan/#pittsburgh-junction) | DrivoR+TOAD | [MP4](media/pittsburgh-junction.mp4) |
| Boston | [Approaching a crosswalk](https://xingao-bit.github.io/TabPlan/#boston-crosswalk) | GTRS-DP | [MP4](media/boston-crosswalk.mp4) |
| Singapore | [Keeping the original path](https://xingao-bit.github.io/TabPlan/#singapore-fork) | WoTE-BEV | [MP4](media/singapore-fork.mp4) |
| Pittsburgh | [Slowing through a bend](https://xingao-bit.github.io/TabPlan/#pittsburgh-bend) | ChainFlow-VLA S1 | [MP4](media/pittsburgh-bend.mp4) |

## Results

In a four-city evaluation on NAVSIM v2, we held out one city at a time. TabPlan raised mean EPDMS from **39.45 to 44.23** across 18 planners. The mean uses 225 scene pairs from 76 driving logs. The six selected clips illustrate individual decisions.

[See the results and study overview](https://xingao-bit.github.io/TabPlan/#results)

## Viewing locally

Download the repository and open `index.html` in a modern browser. The player and media are self-contained.

Camera imagery and driving records come from [nuPlan](https://www.nuscenes.org/nuplan). See [media credits and terms](NOTICE.md) for attribution, modifications and reuse.
