import { lessons } from './course.ts'

export const kinds = ['公式', '判定', '解题方法'] as const
export type FormulaKind = typeof kinds[number]
type Supplement = readonly [topicId: string, title: string, kind: FormulaKind, formula: string, rule: string, keywords: string]

const tex = String.raw
const additional: readonly Supplement[] = [
  ['event-rules', '德摩根律', '公式', tex`(A\cup B)^c=A^c\cap B^c,\quad (A\cap B)^c=A^c\cup B^c`, '两个事件均不发生时，对并集取补；至少一个未发生时，对交集取补。', '事件运算 交 并 补 对立'],
  ['classical-geometric', '组合数', '公式', tex`\binom{n}{k}=\frac{n!}{k!(n-k)!}`, '从 n 个不同对象中无序选 k 个。先确定试验的基本结果等可能。', '古典概型 组合数 选球'],
  ['bayes-rule', '全概率公式', '公式', tex`P(A)=\sum_i P(B_i)P(A\mid B_i)`, 'Bᵢ 构成完备事件组；零概率分支的联合贡献为 0。', '完备事件组 条件概率 total probability'],
  ['independent-trials', '至少成功一次', '解题方法', tex`P(X\ge1)=1-(1-p)^n`, '独立重复试验，单次成功率都为 p。优先从全失败的补事件计算。', '伯努利 二项'],
  ['cdf-pmf', '分布函数的跳跃', '公式', tex`P(X=x)=F(x)-F(x^-)`, '适用于任意分布函数，注意左极限与右连续值的区别。', 'CDF 分布律 间断点'],
  ['discrete-families', '超几何分布', '公式', tex`P(X=k)=\frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}}`, '从 N 个对象（K 个符合条件）中不放回地取 n 个；k 需同时满足两种对象数量的限制。', '超几何 不放回 抽样 hypergeometric'],
  ['discrete-families', '几何分布', '公式', tex`P(T=k)=(1-p)^{k-1}p,\quad k=1,2,\ldots`, 'T 是独立重复试验首次成功所在的次数，0<p≤1。', '几何 首次成功 等待'],
  ['continuous-families', '指数分布的无记忆性', '公式', tex`P(T>s+t\mid T>s)=e^{-\lambda t}`, 'T 是速率 λ>0 的指数变量，s,t≥0。', '指数分布 生存函数 exponential'],
  ['transformations', '单调变换求密度', '解题方法', tex`f_Y(y)=f_X(g^{-1}(y))\left|(g^{-1})'(y)\right|`, 'Y=g(X)，在支撑区间上要求 g 可逆且相应变换公式适用。分段单调时分别计算后相加。', '变量变换 雅可比 反函数'],
  ['joint-marginal', '联合分布求矩形概率', '公式', tex`P(a<X\le b,c<Y\le d)=F(b,d)-F(a,d)-F(b,c)+F(a,c)`, '按右闭左开矩形取差，含有离散点质量时尤其注意端点。', '二维 CDF 矩形概率 容斥'],
  ['conditional-density', '由条件密度恢复联合密度', '公式', tex`f_{X,Y}(x,y)=f_X(x)f_{Y\mid X}(y\mid x)`, '边缘密度为正的区域可这样相乘；写出两因子的有效支撑域。', '条件分布 边缘密度 条件密度'],
  ['independence', '联合密度分解判据', '判定', tex`X\perp Y\iff f_{X,Y}(x,y)=f_X(x)f_Y(y)\quad\text{a.e.}`, '有联合密度时检查几乎处处分解，包括支撑域外。', '独立性 乘积 支撑域'],
  ['joint-functions', '最大值与最小值', '公式', tex`F_{\max}(z)=\prod_{i=1}^n F_i(z),\quad F_{\min}(z)=1-\prod_{i=1}^n[1-F_i(z)]`, '变量相互独立。最大值用左尾交事件，最小值用右尾交事件的补。', '最值 最大值 最小值 顺序统计量'],
  ['expectation', '离散型函数期望', '公式', tex`E[g(X)]=\sum_k g(x_k)P(X=x_k)`, '相应期望存在时可直接按原分布求和，无需求出 g(X) 的分布。', '数学期望 分布律 LOTUS'],
  ['variance-moments', '平方损失的最小点', '解题方法', tex`E[(X-a)^2]=D(X)+(EX-a)^2`, 'X 有限二阶矩。按常数 a 优化时，最小点为 EX，最小值等于方差。', '二阶矩 方差 平方误差'],
  ['covariance', '线性组合的方差', '公式', tex`D(aX+bY)=a^2D(X)+b^2D(Y)+2ab\operatorname{Cov}(X,Y)`, '二阶矩存在；独立或不相关时协方差项为零。', '协方差 相关 系数 方差 展开'],
  ['common-moments', '均匀分布的均值与方差', '公式', tex`X\sim U(a,b):\quad EX=\frac{a+b}{2},\quad D(X)=\frac{(b-a)^2}{12}`, 'a<b；方差取区间长度平方，平移不改变长度。', '均匀分布 均值 方差'],
  ['chebyshev', '平方样本均值的尾概率', '解题方法', tex`P\!\left(\left|\overline{X^2}-EX^2\right|\ge\varepsilon\right)\le\frac{EX^4-(EX^2)^2}{n\varepsilon^2}`, '样本独立同分布且四阶矩有限。把各 Xᵢ² 视为新样本再用切比雪夫。', '切比雪夫 四阶矩 样本平方'],
  ['law-of-large-numbers', '伯努利大数定律', '判定', tex`\frac{1}{n}\sum_{i=1}^n I_i\xrightarrow{P}p`, 'Iᵢ 是独立同分布、成功率为 p 的示性变量。频率收敛于概率。', '频率 伯努利 大数定律'],
  ['clt-iid', '样本均值的标准化', '公式', tex`\frac{\overline X-\mu}{\sigma/\sqrt n}\xrightarrow{d}N(0,1)`, '独立同分布且 0<σ²<∞。总体正态时，有限 n 也有精确正态分布。', 'CLT 中心极限 正态 标准化 标准误'],
  ['normal-approximation', '连续性修正换边界', '解题方法', tex`P(a\le X\le b)\approx P(a-\tfrac12\le Y\le b+\tfrac12)`, 'X 为整数型二项变量，a、b 为整数，Y 取同均值同方差的正态。', '正态近似 整数边界 连续修正'],
  ['statistics', '样本方差的计算式', '公式', tex`S^2=\frac{\sum_i X_i^2-n\overline X^2}{n-1}`, 'n>1，使用无偏样本方差的分母约定。', '样本方差 离均差 样本矩'],
  ['chi-square', '样本方差的方差', '公式', tex`E(S^2)=\sigma^2,\qquad D(S^2)=\frac{2\sigma^4}{n-1}`, '均值公式对任意有有限方差的独立同分布样本成立；这里的方差公式要求正态总体。', '正态总体 卡方 样本方差 方差的方差'],
  ['t-f', 't 分布与 F 分布的关系', '公式', tex`T\sim t(\nu)\Rightarrow T^2\sim F(1,\nu)`, '分子标准正态与分母卡方变量独立。用来在双尾 t 概率与单尾 F 概率间转换。', '学生分布 t平方 F分布'],
  ['quantiles', 'F 分布上侧分位数换尾', '公式', tex`F_\alpha(r,s)=1/F_{1-\alpha}(s,r)`, 'Fα 是上侧分位点。取倒数同时交换自由度与上下尾。', '上侧分位数 下侧分位数 F分布'],
  ['mom-estimation', '正态总体的矩估计', '解题方法', tex`\widehat\mu=\overline X,\qquad \widehat{\sigma^2}=\overline{X^2}-\overline X^2`, '将一、二阶原点矩分别等同于样本对应矩。', '点估计 矩估计 正态'],
  ['likelihood', '似然的对数与驻点检查', '解题方法', tex`\ell(\theta)=\sum_{i=1}^n\ln f_\theta(x_i)`, '只在似然为正的合法范围取对数。支撑随参数改变时还需检查边界。', '极大似然 最大似然 MLE 对数似然'],
  ['estimator-quality', '均方误差分解', '公式', tex`\operatorname{MSE}_\theta(T)=D_\theta(T)+[E_\theta(T)-\theta]^2`, '比较估计量时分清方差与偏差。估计量无偏时，均方误差等于方差。', 'MSE 偏差 估计量 效率'],
  ['confidence-intervals', '单正态总体方差置信区间', '公式', tex`\left[\frac{(n-1)S^2}{\chi^2_{\alpha/2}(n-1)},\frac{(n-1)S^2}{\chi^2_{1-\alpha/2}(n-1)}\right]`, '采用上侧分位数。解关于正方差的双边不等式后，较大的分位数放在下限的分母。', '卡方 区间估计 方差 CI'],
  ['confidence-intervals', '方差相等时均值差置信区间', '公式', tex`(\overline X-\overline Y)\pm t_{\alpha/2}(n+m-2)\,S_p\sqrt{1/n+1/m}`, '两个独立正态样本，方差未知但相等。Sₚ 为合并标准差。', '双总体 两样本 合并方差 置信区间'],
  ['test-errors', '检验功效', '公式', tex`\pi(\theta)=P_\theta(\text{拒绝 }H_0)=1-\beta(\theta),\quad\theta\in\Theta_1`, '对备择中的具体参数计算。拒绝事件和未拒绝事件互补。', '功效 power 第二类错误'],
  ['mean-tests', '已知方差的均值 z 检验', '解题方法', tex`Z=\frac{\overline X-\mu_0}{\sigma/\sqrt n}\sim N(0,1)\quad(\mu=\mu_0)`, '正态总体方差已知。左侧、右侧、双侧备择对应不同拒绝域。', 'z检验 显著性 正态均值'],
  ['variance-tests', '单总体方差的双侧拒绝域', '判定', tex`Q<\chi^2_{1-\alpha/2}(n-1)\ \text{或}\ Q>\chi^2_{\alpha/2}(n-1)`, 'Q=(n−1)S²/σ₀²，正态总体。采用上侧分位数并在两尾各放 α/2。', '卡方检验 双侧拒绝域 方差'],
  ['two-sample-tests', '方差比的 F 检验枢轴量', '公式', tex`\frac{S_1^2/S_2^2}{r_0}\sim F(n_1-1,n_2-1)\quad(H_0:\sigma_1^2/\sigma_2^2=r_0)`, '两个独立正态样本。分子分母顺序须与方差比的原假设一致。', '双样本 双总体 F检验 方差比'],
]

const methods = new Set(['transformations', 'mom-estimation', 'likelihood', 'normal-approximation', 'mean-tests'])
const criteria = new Set(['independence', 'law-of-large-numbers', 'test-errors'])

export const formulaEntries = lessons.flatMap((entry) => {
  const { topic } = entry
  const kind: FormulaKind = methods.has(topic.id) ? '解题方法' : criteria.has(topic.id) ? '判定' : '公式'
  return [
    { ...entry, id: topic.id, title: topic.title, kind, formula: topic.formula, rule: topic.rule, keywords: '' },
    ...additional.filter(([topicId]) => topicId === topic.id).map(([,title,kind,formula,rule,keywords], index) => ({
      ...entry, id: topic.id + '-' + (index + 1), title, kind, formula, rule, keywords,
    })),
  ]
})

export function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('zh-CN').replace(/[\s\\{}]/g, '')
}
