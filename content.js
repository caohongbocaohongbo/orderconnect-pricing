// 套餐、权益和价格于 2026-11-11 核对；付款资料于 2026-11-13 从原站核对。
// 二维码是原站当前付款页的静态快照，刷新和订单信息仍由原系统提供。
// 不保存登录账号、密码、会话或酒店经营数据。
window.ORDERCONNECT_CONTENT = {
  sourceUrl: 'https://irevelz1-test.redaug.cn/orderconnectPro?payMethod=ALIPAY&redirect=%2Fhome',
  homeUrl: 'https://irevelz1-test.redaug.cn/home',
  price: 1999,
  period: '年',
  basic: [
    { title: '3 个免费客户名额', description: '可免费对接 3 个客户，并处理其订单。' },
    { title: '渠道订单集中处理', description: '各渠道订单集中管理，方便日常接单与处理。' },
    { title: '不同渠道分别定价', description: '按渠道设置价格，满足不同客户的合作需求。' },
    { title: '统一在线收款', description: '订单款项统一在线收取。' }
  ],
  pro: [
    { icon: 'users', title: '客户对接数量不限', description: '不受 3 个免费名额限制，可对接更多合作客户。' },
    { icon: 'award', title: '企业协议招标推荐机会', description: '增加进入企业协议招标推荐名单的机会。' },
    { icon: 'map', title: '周边企业协议预订分布', description: '查看酒店周边企业的协议预订分布，了解附近企业的订房需求。' },
    { icon: 'chart', title: '竞争对手洞察', description: '了解竞争对手的相关信息，帮助酒店制定销售策略。' },
    { icon: 'link', title: '酒店管理系统（PMS）对接', description: '目前支持绿云，其他 PMS 持续对接中。' }
  ],
  comparison: [
    { group: '日常接单与经营' },
    { label: '客户对接数量', basic: '3 个免费客户名额', pro: '不限', highlight: true },
    { label: '渠道订单集中处理', basic: true, pro: true },
    { label: '不同渠道分别定价', basic: true, pro: true },
    { label: '统一在线收款', basic: true, pro: true },
    { group: '专业版新增权益' },
    { label: '企业协议招标推荐机会', basic: false, pro: true },
    { label: '周边企业协议预订分布', basic: false, pro: true },
    { label: '竞争对手洞察', basic: false, pro: true },
    { label: '酒店管理系统（PMS）对接', basic: false, pro: '目前支持绿云' }
  ],
  views: [
    { label: '看附近', title: '周边企业预订', description: '按 1、3、5 公里查看企业住宿情况。', bullets: ['看 5 公里内企业', '看订了多少、花了多少', '没合作的，优先去谈'], image: 'assets/figma/product-nearby.webp' },
    { label: '找新客', title: '还没合作的企业', description: '没签约、订单多的客户，先安排销售跟进。', bullets: ['准备酒店资料', '整理价格和服务', '争取进入企业可订名单'], image: 'assets/viewer-new-customers.c7db625d.webp' },
    { label: '守老客', title: '已经合作的企业', description: '老客户订到哪里、有没有分流，也能看到。', bullets: ['订单信息更集中', '入住、取消更好查', '月结、发票、对账更清楚'], image: 'assets/viewer-existing-customers.38e6a64b.webp' },
    { label: '接订单', title: '更多订房入口', description: '商旅、企业、银行航司等入口，尽量接到同一套流程里。', bullets: ['商旅公司入口', '企业员工订房入口', '银行、航司等会员入口'], image: 'assets/viewer-channels.93d7a1da.webp' }
  ],
  faqs: [
    { question: '如何付款？', answer: '支持在线支付；如需对公转账，付款后联系在线客服确认。' },
    { question: '如何开票？', answer: '左侧菜单“设置 → 专业版管理 → 发票申请”，按页面提示提交。' },
    { question: '多久开通？', answer: '在线支付后立即生效。对公转账确认到账后，当天处理开通。' },
    { question: '专业版有问题怎么办？', answer: '网站右下角在线客服，选择平台商服，再咨询订单通升级专业版。' }
  ],
  payments: {
    alipay: {
      title: '支付宝扫码付款',
      text: '使用支付宝扫描下方二维码，付款前请核对订单及金额。',
      note: '在线支付后立即生效，可申请发票',
      qrImage: 'assets/alipay-qr.png',
      capturedAt: '2026-11-13'
    },
    transfer: {
      title: '对公转账',
      text: '请转账至以下企业账户，并备注本次订单号。',
      note: '确认到账后，当天处理开通',
      sourceUrl: 'https://irevelz1-test.redaug.cn/orderconnectPro?payMethod=transfer&redirect=%2Fhome',
      accountName: '深圳市天下房仓科技有限公司',
      bankName: '平安银行车公庙支行',
      accountNumber: '11017600677005',
      receiptEmail: 'titan-hospitality@fangcang.com'
    }
  },
  contact: { name: '刘经理', phone: '189-0640-0505', hotline: '400-966-9600', email: 'titan-hospitality@fangcang.com' },
  agreementUrl: 'https://irevelz1-test.redaug.cn/static/orderconnectPro/user-service-agreement.html',
  privacyUrl: 'https://irevelz1-test.redaug.cn/static/orderconnectPro/privacy-policy.html'
};
