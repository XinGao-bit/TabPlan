const cities = {
  all: ['All cities', '全部城市'],
  singapore: ['Singapore', '新加坡'],
  vegas: ['Las Vegas', '拉斯维加斯'],
  pittsburgh: ['Pittsburgh', '匹兹堡'],
  boston: ['Boston', '波士顿']
}

const scenes = [
  {
    id: 'singapore-turn', city: 'singapore', planner: 'ChainFlow-VLA S2',
    title: ['Following the left-turn lane', '沿左转车道行驶'],
    caption: [
      'The road splits around an island. Only TabPlan follows the arrow into the left branch.',
      '前方道路被导流岛分开。三条路线中，只有 TabPlan 沿地面箭头驶入左侧分支。'
    ],
    scores: ['0.0', '0.0', '86.3'],
    lengths: ['29.9', '29.9', '24.1']
  },
  {
    id: 'las-vegas-traffic', city: 'vegas', planner: 'GTRS-DP',
    title: ['Leaving room in traffic', '给前车留出距离'],
    caption: [
      'As traffic slows, CatBoost and TabPlan choose the same shorter path. It ends 5.2 meters before the original one.',
      '前方车流减速。CatBoost 和 TabPlan 选择了同一条较短的轨迹，终点比原方案近 5.2 米。'
    ],
    scores: ['0.0', '100.0', '100.0'],
    lengths: ['28.0', '22.8', '22.8']
  },
  {
    id: 'pittsburgh-junction', city: 'pittsburgh', planner: 'DrivoR+TOAD',
    title: ['Making the turn', '从路口起步转弯'],
    caption: [
      'The first two paths cover just 4.5 meters. TabPlan continues into the turn, following the direction of the recorded drive.',
      '前两条路线只向前延伸了 4.5 米。TabPlan 选择继续转弯，与实车的行驶方向一致。'
    ],
    scores: ['73.7', '73.7', '93.8'],
    lengths: ['4.5', '4.5', '15.4']
  },
  {
    id: 'boston-crosswalk', city: 'boston', planner: 'GTRS-DP',
    title: ['Approaching a crosswalk', '驶近人行横道'],
    caption: [
      'Watch the endpoints near the crossing. TabPlan stays closer to the recorded path as the other two plans extend farther into the junction.',
      '看斑马线附近的轨迹终点。前两条路线向路口内延伸得更远，TabPlan 的终点更接近实车位置。'
    ],
    scores: ['0.0', '0.0', '100.0'],
    lengths: ['27.1', '26.5', '23.5']
  },
  {
    id: 'singapore-fork', city: 'singapore', planner: 'WoTE-BEV',
    title: ['Keeping the original path', '保留原有路线'],
    caption: [
      'Here the original planner already follows the left branch. TabPlan keeps that choice while CatBoost turns toward the median.',
      '这次原规划器已选中左侧分支。TabPlan 保留这条路线，CatBoost 则偏向右侧的分隔岛。'
    ],
    scores: ['88.0', '0.0', '88.0'],
    lengths: ['24.0', '16.9', '24.0']
  },
  {
    id: 'pittsburgh-bend', city: 'pittsburgh', planner: 'ChainFlow-VLA S1',
    title: ['Slowing through a bend', '弯道内减速跟车'],
    caption: [
      'All three paths bend left. The difference is how far the car would travel in four seconds, 20.9 meters with TabPlan and 34.3 meters with the other two choices.',
      '三条路线都向左弯，区别在于四秒内走多远。TabPlan 选择行驶 20.9 米，另外两种选择均为 34.3 米。'
    ],
    scores: ['0.0', '0.0', '89.8'],
    lengths: ['34.3', '34.3', '20.9']
  }
]
