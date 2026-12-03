import { t, type Dictionary } from 'intlayer';

// 导航、按钮、栏目标题等界面文案。长正文放在 src/content 中。
const siteContent = {
  key: 'site',
  content: {
    meta: {
      title: t({
        ja: 'VNJ株式会社 | 不動産開発・投資・運営',
        en: 'VNJ Co., Ltd. | Real estate development and operations',
        zh: 'VNJ株式会社 | 不動產開發・投資・營運',
      }),
      description: t({
        ja: 'VNJは、不動産の開発・投資・コンサルティング・運営を一体で手がける総合不動産会社です。',
        en: 'VNJ brings together real estate development, investment, consulting and property operations.',
        zh: 'VNJ 是整合不動產開發、投資、顧問與營運的綜合不動產企業。',
      }),
    },
    brandSuffix: t({ ja: '株式会社', en: 'Co., Ltd.', zh: '株式会社' }),
    skip: t({ ja: '本文へスキップ', en: 'Skip to content', zh: '跳至主要內容' }),
    primaryNav: t({ ja: 'メインメニュー', en: 'Primary', zh: '主選單' }),
    languageNav: t({ ja: '言語', en: 'Language', zh: '語言' }),
    nav: {
      company: t({ ja: '会社概要', en: 'Company', zh: '公司簡介' }),
      businesses: t({ ja: '事業内容', en: 'Businesses', zh: '事業內容' }),
      projects: t({ ja: 'プロジェクト', en: 'Projects', zh: '專案' }),
      news: t({ ja: 'トピックス', en: 'Topics', zh: '最新消息' }),
      contact: t({ ja: 'お問い合わせ', en: 'Contact', zh: '聯絡我們' }),
    },
    hero: {
      titleLine1: t({ ja: '不動産を、', en: 'A longer view', zh: '以長遠視野，' }),
      titleLine2: t({ ja: '長い視点で。', en: 'of real estate.', zh: '看待不動產。' }),
      lead: t({
        ja: '不動産の開発・投資・コンサルティング・運営。',
        en: 'Real estate development, investment, consulting and operations.',
        zh: '不動產開發、投資、顧問與營運。',
      }),
      cta: t({ ja: '事業を見る', en: 'Explore our businesses', zh: '瀏覽事業內容' }),
    },
    aboutLink: t({ ja: '会社概要', en: 'About Us', zh: '關於我們' }),
    servicesTitle: t({ ja: '事業内容', en: 'Our businesses', zh: '事業內容' }),
    projectsTitle: t({ ja: 'プロジェクト', en: 'Projects', zh: '專案' }),
    projectMap: {
      byArea: t({ ja: 'エリア別', en: 'By area', zh: '依區域' }),
      other: t({ ja: 'その他・地図未掲載', en: 'Other / not mapped', zh: '其他・未標示於地圖' }),
      note: t({
        ja: '所在地を行政区ごとに集計しています。地図上の表示は個別の所在地を示すものではありません。',
        en: 'Projects are grouped by ward. Map markers do not show exact property locations.',
        zh: '專案依行政區彙整，地圖標示並非個別專案的確切位置。',
      }),
      credit: t({
        ja: '国土交通省「国土数値情報（行政区域データ）」をもとに NII が加工したデータを簡略化',
        en: 'Administrative boundaries from MLIT, processed by NII and simplified for this map',
        zh: '行政區界資料由日本國土交通省提供，經 NII 加工並簡化',
      }),
      viewProject: t({ ja: 'プロジェクトを見る', en: 'View project', zh: '查看專案' }),
      closePreview: t({ ja: '画像を閉じて地図に戻る', en: 'Close image and return to map', zh: '關閉圖片並返回地圖' }),
    },
    topicsTitle: t({ ja: 'トピックス', en: 'Topics', zh: '最新消息' }),
    viewArchive: t({ ja: '一覧を見る', en: 'View archive', zh: '查看全部' }),
    allTopics: t({ ja: 'トピックス一覧', en: 'All topics', zh: '全部消息' }),
    kind: {
      project: t({ ja: 'プロジェクト', en: 'Project', zh: '專案' }),
      topic: t({ ja: 'トピックス', en: 'Topic', zh: '消息' }),
    },
    backToArchive: {
      project: t({ ja: 'プロジェクト一覧へ戻る', en: 'Back to projects', zh: '返回專案列表' }),
      topic: t({ ja: 'トピックス一覧へ戻る', en: 'Back to topics', zh: '返回消息列表' }),
    },
    otherServices: t({ ja: 'その他の事業', en: 'Other businesses', zh: '其他事業' }),
    about: {
      message: t({ ja: 'メッセージ', en: 'Message', zh: '企業訊息' }),
      mission: t({ ja: 'ミッション', en: 'Mission', zh: '使命' }),
      profile: t({ ja: '会社概要', en: 'Company profile', zh: '公司概要' }),
    },
    contact: {
      title: t({ ja: 'お問い合わせ', en: 'Contact VNJ', zh: '聯絡 VNJ' }),
      button: t({ ja: 'お問い合わせフォーム', en: 'Send an inquiry', zh: '填寫諮詢表單' }),
      office: t({ ja: '大阪本社', en: 'Osaka head office', zh: '大阪總公司' }),
      addressLine1: t({
        ja: '〒550-0011 大阪府大阪市西区阿波座1-3-15',
        en: '10F Kanden Real Estate Nishihonmachi Building',
        zh: '〒550-0011 大阪府大阪市西區阿波座1-3-15',
      }),
      addressLine2: t({
        ja: '関電不動産西本町ビル10階',
        en: '1-3-15 Awaza, Nishi-ku, Osaka 550-0011, Japan',
        zh: '關電不動產西本町大樓10樓',
      }),
    },
    contactPage: {
      lead: t({
        ja: '開発・投資・コンサルティング・運営に関するご相談は、下記フォームよりお問い合わせください。担当者より折り返しご連絡いたします。',
        en: 'For enquiries about development, investment, consulting or operations, please use the form below. A member of our team will be in touch.',
        zh: '有關開發、投資、顧問與營運的諮詢，請填寫以下表單，我們的負責人將盡快與您聯繫。',
      }),
      formTitle: t({ ja: 'お問い合わせフォーム', en: 'Inquiry form', zh: '諮詢表單' }),
      company: t({ ja: '会社名', en: 'Company name', zh: '公司名稱' }),
      name: t({ ja: 'お名前', en: 'Name', zh: '姓名' }),
      email: t({ ja: 'メールアドレス', en: 'Email', zh: '電子郵件' }),
      message: t({ ja: 'お問い合わせ内容', en: 'Inquiry details', zh: '諮詢內容' }),
      required: t({ ja: '必須', en: 'Required', zh: '必填' }),
      submit: t({ ja: '送信する', en: 'Send', zh: '送出' }),
      sending: t({ ja: '送信中…', en: 'Sending…', zh: '傳送中…' }),
      success: t({
        ja: '送信しました。お問い合わせありがとうございます。',
        en: 'Thank you. Your inquiry has been sent.',
        zh: '已送出，感謝您的諮詢。',
      }),
      error: t({
        ja: '送信できませんでした。時間をおいて再度お試しください。',
        en: 'Your inquiry could not be sent. Please try again later.',
        zh: '送出失敗，請稍後再試。',
      }),
      unavailable: t({
        ja: 'フォームは現在準備中です。',
        en: 'The inquiry form is not available yet.',
        zh: '表單尚在準備中。',
      }),
    },
    backToTop: t({ ja: 'ページトップへ', en: 'Back to top', zh: '回到頁首' }),
    notFound: {
      title: t({ ja: 'ページが見つかりません', en: 'Page not found', zh: '找不到頁面' }),
      body: t({
        ja: 'お探しのページは移動または削除された可能性があります。',
        en: 'The page you are looking for may have moved or no longer exists.',
        zh: '您要找的頁面可能已移動或不存在。',
      }),
      home: t({ ja: 'トップページへ', en: 'Go to the home page', zh: '回到首頁' }),
    },
  },
} satisfies Dictionary;

export default siteContent;
