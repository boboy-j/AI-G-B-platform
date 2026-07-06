// 消息中心mock数据
export const messageList = {
  code: 200,
  message: 'success',
  data: {
    records: [
      { messageId: 1, userId: 1, type: 1, typeText: '系统通知', title: '欢迎使用政企慧通平台', content: '感谢您注册政企慧通平台，开启智能政企匹配之旅！平台致力于为企业精准匹配政策资源、招商项目和投资机构，助力企业发展。', relatedType: null, relatedId: null, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-03 09:00:00', createdAt: '2026-07-03 09:00:00' },
      { messageId: 2, userId: 1, type: 1, typeText: '系统通知', title: '企业资料审核通过', content: '您提交的企业资料已通过平台审核，现在可以使用全部匹配功能了。', relatedType: 'enterprise', relatedId: 1, isRead: 1, readAt: '2026-07-02 14:30:00', pushChannel: 1, pushStatus: 1, pushAt: '2026-07-02 14:30:00', createdAt: '2026-07-02 14:30:00' },
      { messageId: 3, userId: 1, type: 4, typeText: '政策提醒', title: '新政策发布提醒', content: '《深圳市专精特新中小企业培育行动计划》已发布，最高补贴200万元，与您的企业高度匹配，请及时查看申报。', relatedType: 'policy', relatedId: 1, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-03 08:30:00', createdAt: '2026-07-03 08:30:00' },
      { messageId: 4, userId: 1, type: 2, typeText: '匹配提醒', title: '智能匹配完成', content: '您的企业匹配到5条新政策，匹配度最高达95%，其中3条政策可申报，建议尽快查看。', relatedType: 'policy', relatedId: 1, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-03 10:00:00', createdAt: '2026-07-03 10:00:00' },
      { messageId: 5, userId: 1, type: 3, typeText: '对接消息', title: '投资机构对接意向', content: '红杉中国对您的企业项目表示关注，已发起对接意向，请尽快回复并提交BP材料。', relatedType: 'fund', relatedId: 1, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-03 09:30:00', createdAt: '2026-07-03 09:30:00' },
      { messageId: 6, userId: 1, type: 4, typeText: '政策提醒', title: '政策申报即将截止', content: '您收藏的《关于支持高新技术企业创新发展的若干措施》申报将于7月15日截止，请尽快提交申报材料。', relatedType: 'policy', relatedId: 2, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-02 09:00:00', createdAt: '2026-07-02 09:00:00' },
      { messageId: 7, userId: 1, type: 2, typeText: '匹配提醒', title: '招商项目匹配推荐', content: '系统为您匹配到2个优质招商项目，符合您的企业投资方向，点击查看项目详情。', relatedType: 'project', relatedId: 1, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-02 11:20:00', createdAt: '2026-07-02 11:20:00' },
      { messageId: 8, userId: 1, type: 3, typeText: '对接消息', title: '政策咨询回复', content: '您咨询的《深圳市专精特新中小企业培育行动计划》申报条件已回复，请查看详情。', relatedType: 'policy', relatedId: 1, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-02 16:00:00', createdAt: '2026-07-02 16:00:00' },
      { messageId: 9, userId: 1, type: 1, typeText: '系统通知', title: '系统维护通知', content: '平台将于本周六凌晨2:00-4:00进行系统升级维护，届时部分功能可能无法使用，请提前安排。', relatedType: null, relatedId: null, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-07-01 18:00:00', createdAt: '2026-07-01 18:00:00' },
      { messageId: 10, userId: 1, type: 2, typeText: '匹配提醒', title: '投资机构匹配成功', content: '您的企业匹配到3家投资机构，其中红杉中国与您的行业匹配度最高，建议优先对接。', relatedType: 'fund', relatedId: 1, isRead: 1, readAt: '2026-07-01 14:00:00', pushChannel: 1, pushStatus: 1, pushAt: '2026-07-01 14:00:00', createdAt: '2026-07-01 14:00:00' },
      { messageId: 11, userId: 1, type: 3, typeText: '对接消息', title: '招商项目对接进展', content: '您关注的"新能源汽车产业园建设项目"已更新进展，项目进入签约阶段，点击查看最新动态。', relatedType: 'project', relatedId: 1, isRead: 1, readAt: '2026-07-01 10:00:00', pushChannel: 1, pushStatus: 1, pushAt: '2026-07-01 10:00:00', createdAt: '2026-07-01 10:00:00' },
      { messageId: 12, userId: 1, type: 4, typeText: '政策提醒', title: '政策匹配推荐', content: '系统为您匹配到3条新的政策支持，包括税收优惠、研发补贴和人才引进政策，点击查看详情。', relatedType: 'policy', relatedId: 3, isRead: 1, readAt: '2026-07-01 16:00:00', pushChannel: 1, pushStatus: 1, pushAt: '2026-07-01 16:00:00', createdAt: '2026-07-01 16:00:00' },
      { messageId: 13, userId: 1, type: 1, typeText: '系统通知', title: '新功能上线：路演对接', content: '投资机构模块已上线路演对接功能，企业可在线提交BP并预约路演，快来体验吧！', relatedType: 'fund', relatedId: 1, isRead: 0, readAt: null, pushChannel: 1, pushStatus: 1, pushAt: '2026-06-30 10:00:00', createdAt: '2026-06-30 10:00:00' },
      { messageId: 14, userId: 1, type: 2, typeText: '匹配提醒', title: '政策匹配更新', content: '本周新增8条可申报政策，其中4条与企业行业高度匹配，快去看看吧。', relatedType: 'policy', relatedId: 2, isRead: 1, readAt: '2026-06-30 09:30:00', pushChannel: 1, pushStatus: 1, pushAt: '2026-06-30 09:30:00', createdAt: '2026-06-30 09:30:00' },
      { messageId: 15, userId: 1, type: 3, typeText: '对接消息', title: 'BP材料已收到', content: '深创投已收到您提交的商业计划书，将在3个工作日内给予反馈，请耐心等待。', relatedType: 'fund', relatedId: 4, isRead: 1, readAt: '2026-06-30 15:00:00', pushChannel: 1, pushStatus: 1, pushAt: '2026-06-30 15:00:00', createdAt: '2026-06-30 15:00:00' }
    ],
    total: 21,
    current: 1,
    size: 10
  }
}

export const unreadCount = {
  code: 200,
  message: 'success',
  data: 10
}
