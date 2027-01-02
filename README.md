# TabPlan

**Few-Shot Trajectory Commitment for Frozen Driving Planners via Tabular Foundation Models**

Beijing Institute of Technology · Institute of Computing Technology, Chinese Academy of Sciences · Nanyang Technological University

[**Watch the research film · 2:26**](https://xingao-bit.github.io/TabPlan/) · [Six driving scenes](https://xingao-bit.github.io/TabPlan/#scenes) · [Interactive results](https://xingao-bit.github.io/TabPlan/#results) · [中文主页](https://xingao-bit.github.io/TabPlan/?lang=zh)

[![TabPlan selects the left branch in Singapore while the original planner selects the right branch. Watch the narrated research film.](media/tabplan.jpg)](https://xingao-bit.github.io/TabPlan/#film)

[Play or download the MP4](https://xingao-bit.github.io/TabPlan/media/tabplan.mp4) · [English subtitles](media/tabplan.en.srt)

At a fork in Singapore, the planner proposes a left turn but chooses the right branch. At another junction the planner already makes the correct turn. **TabPlan** uses a few past driving examples to decide when to switch trajectories and when to keep the original plan. A frozen tabular foundation model weighs the immediate trade-off and the effect on the next decision.

- **No driving-specific pretraining** for the tabular foundation model.
- **No fine-tuning** for a new driving planner.
- **No gradient updates** at deployment.

**Paper submission is in progress. We will open-source the full codebase soon.**

## Results

We evaluated 18 frozen planners across three paradigms on NAVSIM v2. The study covers end-to-end, vision-language-action and world-action models in Boston, Las Vegas, Pittsburgh and Singapore.

| Evaluation | Comparison | Result |
| --- | --- | --- |
| Cross-city | 18 planners, one city held out at a time | **18 of 18 improved**. Mean EPDMS rose from 39.45 to **44.52** (+5.06), 1.15 points above CatBoost with the same supervision. |
| Few-shot | Six native planners, five random seeds | TabPlan scored **48.66 with 128 scenes**. CatBoost MultiQuantile scored 48.45 with 512. |
| Stability | Eight planners, six matched budgets from 16 to 512 scenes | TabPlan produced **14–32% fewer** drops of more than 25 points than CatBoost MultiQuantile. |
| Transfer | No examples from the target city or planner family | Across six planners from five families, mean EPDMS rose from **47.30 to 49.01**. |
| Closed-loop simulation | 26 nuPlan v1.1 scenarios, four settings | Single-horizon TabPlan scored **83.94**, gaining **7.35 points** over native post-processing. |

Gains use unrounded scores. The 95% confidence interval for the cross-city gain is +4.31 to +5.82 points, with driving logs as clusters.

### How much data does TabPlan need?

Each row averages five random seeds. The planner groups are nested. The reference method is CatBoost MultiQuantile.

| Planner group | TabPlan | CatBoost MultiQuantile | Share of reference scenes |
| --- | --- | --- | --- |
| All eight in the few-shot study | **46.77** on 128 scenes | 46.56 on 256 scenes | ½ |
| Six native planners | **48.66** on 128 scenes | 48.45 on 512 scenes | ¼ |
| Five native planners with candidate scores | 51.80 on 64 scenes | 51.82 on 512 scenes | ⅛ |

[Explore both methods at all six sample budgets](https://xingao-bit.github.io/TabPlan/#few-shot)

In a separate timing test, the decision layer ran in **187.1 ms at the median and 292.1 ms at the 95th percentile** on one RTX 5090, with 2,048 context rows, eight candidates and one estimator per model. Peak GPU memory use was 1,102 MiB.

## 中文简介

TabPlan 让自动驾驶规划器借助少量历史场景，判断何时沿用首选轨迹、何时切换到更合适的方案。**通用表格基础模型无需自动驾驶领域专属预训练，无需针对新规划器微调，部署时无需梯度更新。** 在 NAVSIM v2 四城测试中，端到端、视觉语言动作与世界模型三类共 18 个规划器全部提升，平均提高 5.06 分。六个原生规划器上，TabPlan 仅用四分之一的历史场景，平均分就超过了 CatBoost MultiQuantile。单阶段版在 nuPlan 闭环测试中比原生后处理平均提高 7.35 分。

论文正在投稿中，全部代码将于近期开源。

## Selected scenes

Each comparison uses a single front-camera recording. From left to right, the overlays show the original planner, the CatBoost selector (BH-CB) and TabPlan. The colored paths are four-second plans fixed at the decision frame. The camera follows the recorded drive. On the [project page](https://xingao-bit.github.io/TabPlan/#scenes), pause the three views together or compare the paths from above.

| City | Driving decision | Base planner | Clip |
| --- | --- | --- | --- |
| Singapore | [Following the left-turn lane](https://xingao-bit.github.io/TabPlan/#singapore-turn) | ChainFlow-VLA S2 | [MP4](media/singapore-turn.mp4) |
| Singapore | [Keeping the original path](https://xingao-bit.github.io/TabPlan/#singapore-fork) | WoTE-BEV | [MP4](media/singapore-fork.mp4) |
| Las Vegas | [Leaving room in traffic](https://xingao-bit.github.io/TabPlan/#las-vegas-traffic) | GTRS-DP | [MP4](media/las-vegas-traffic.mp4) |
| Pittsburgh | [Making the turn](https://xingao-bit.github.io/TabPlan/#pittsburgh-junction) | DrivoR+TOAD | [MP4](media/pittsburgh-junction.mp4) |
| Boston | [Approaching a crosswalk](https://xingao-bit.github.io/TabPlan/#boston-crosswalk) | GTRS-DP | [MP4](media/boston-crosswalk.mp4) |
| Pittsburgh | [Slowing through a bend](https://xingao-bit.github.io/TabPlan/#pittsburgh-bend) | ChainFlow-VLA S1 | [MP4](media/pittsburgh-bend.mp4) |

## Viewing locally

Download the repository and open `index.html` in a modern browser. The film, synchronized comparisons and interactive results are self-contained.

Camera imagery, map geometry and driving records come from [nuPlan](https://www.nuscenes.org/nuplan). See [media credits and terms](NOTICE.md) for attribution, modifications and reuse.
