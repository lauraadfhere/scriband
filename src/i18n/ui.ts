import type { Locale } from "./locales";
import { DEFAULT_LOCALE } from "./locales";

type UiKey =
	| "nav.home"
	| "nav.blog"
	| "nav.about"
	| "nav.platform"
	| "nav.projects"
	| "nav.companies"
	| "nav.connect"
	| "nav.contact"
	| "nav.policies"
	| "nav.categories"
	| "nav.menu"
	| "nav.signIn"
	| "nav.space"
	| "nav.dashboard"
	| "nav.subscribe"
	| "subscribe.title"
	| "subscribe.eyebrow"
	| "subscribe.body"
	| "subscribe.asideTitle"
	| "subscribe.asideBody"
	| "subscribe.email"
	| "subscribe.submit"
	| "subscribe.submitting"
	| "subscribe.success"
	| "subscribe.successBody"
	| "subscribe.error"
	| "subscribe.privacy"
	| "login.subtitle"
	| "login.email"
	| "login.emailPlaceholder"
	| "login.password"
	| "login.passwordPlaceholder"
	| "login.adminHint"
	| "login.backHome"
	| "admin.title"
	| "admin.subtitle"
	| "admin.nav.posts"
	| "admin.nav.projects"
	| "admin.nav.comments"
	| "admin.nav.subscribers"
	| "admin.nav.analytics"
	| "admin.nav.settings"
	| "admin.nav.viewSite"
	| "admin.logout"
	| "admin.accessRequired"
	| "admin.accessBody"
	| "admin.refresh"
	| "admin.searchPlaceholder"
	| "admin.loading"
	| "admin.empty"
	| "admin.col.title"
	| "admin.col.category"
	| "admin.col.status"
	| "admin.col.date"
	| "site.description"
	| "home.heading"
	| "home.tagline"
	| "home.latest"
	| "home.viewAll"
	| "home.empty"
	| "blog.empty"
	| "about.body"
	| "projects.title"
	| "projects.subtitle"
	| "projects.empty"
	| "companies.title"
	| "companies.subtitle"
	| "companies.empty"
	| "categories.title"
	| "categories.subtitle"
	| "categories.articleOne"
	| "categories.articleMany"
	| "categories.viewAll"
	| "contact.intro"
	| "contact.name"
	| "contact.namePlaceholder"
	| "contact.email"
	| "contact.emailPlaceholder"
	| "contact.subject"
	| "contact.subjectPlaceholder"
	| "contact.subjectGeneral"
	| "contact.subjectFeedback"
	| "contact.subjectSupport"
	| "contact.subjectCollaboration"
	| "contact.subjectOther"
	| "contact.message"
	| "contact.messageHint"
	| "contact.messagePlaceholder"
	| "contact.send"
	| "contact.sending"
	| "contact.otherWays"
	| "contact.emailLabel"
	| "contact.success"
	| "contact.error"
	| "contact.messageRequired"
	| "comments.title"
	| "comments.placeholder"
	| "comments.respond"
	| "comments.empty"
	| "comments.reply"
	| "comments.cancel"
	| "comments.replyingTo"
	| "comments.characters"
	| "comments.draftSaved"
	| "comments.draftRestored"
	| "comments.errorLoad"
	| "comments.errorPost"
	| "comments.errorEmpty"
	| "post.minRead"
	| "post.updated"
	| "post.edit"
	| "post.share"
	| "post.shareX"
	| "post.shareFacebook"
	| "post.shareLinkedIn"
	| "post.copyLink"
	| "post.copied"
	| "post.copyCode"
	| "post.viewImage"
	| "post.downloadImage"
	| "post.closeImage"
	| "post.author"
	| "post.authorBio"
	| "comments.guest"
	| "comments.user"
	| "translate.show"
	| "translate.hide"
	| "translate.loading"
	| "translate.error"
	| "content.untitled"
	| "content.general"
	| "cookie.title"
	| "cookie.p1a"
	| "cookie.p1b"
	| "cookie.p1c"
	| "cookie.p2a"
	| "cookie.p2b"
	| "cookie.p3a"
	| "cookie.p3b"
	| "cookie.p4a"
	| "cookie.p4b"
	| "cookie.privacy"
	| "cookie.cookies"
	| "cookie.legal"
	| "cookie.necessary"
	| "cookie.settings"
	| "cookie.accept"
	| "cookie.close"
	| "footer.rights"
	| "footer.description"
	| "footer.learnTitle"
	| "footer.learnBody"
	| "footer.curiousTitle"
	| "footer.curiousBody"
	| "toc.label"
	| "lang.switch"
	| "search.title"
	| "search.description"
	| "search.button"
	| "search.placeholder"
	| "search.close"
	| "search.hint"
	| "search.noResults"
	| "search.resultsFor"
	| "search.countOne"
	| "search.countMany"
	| "notFound.title"
	| "notFound.description"
	| "notFound.home"
	| "notFound.blog";

const en: Record<UiKey, string> = {
	"nav.home": "Home",
	"nav.blog": "Blog",
	"nav.about": "About",
	"nav.platform": "Liberta Platform",
	"nav.projects": "Project list",
	"nav.companies": "Companies",
	"nav.connect": "Connect",
	"nav.contact": "Contact",
	"nav.policies": "Policies",
	"nav.categories": "Categories",
	"nav.menu": "Menu",
	"nav.signIn": "Sign in",
	"nav.space": "Space",
	"nav.dashboard": "Dashboard",
	"nav.subscribe": "Subscribe",
	"subscribe.title": "Stay Connected",
	"subscribe.eyebrow": "Newsletter",
	"subscribe.body": "Get the latest stories, ideas, and updates from Scriband — clear writing, delivered to your inbox.",
	"subscribe.asideTitle": "Stories worth reading.",
	"subscribe.asideBody": "Join readers who follow Scriband for thoughtful posts every week.",
	"subscribe.email": "Enter your email",
	"subscribe.submit": "Subscribe",
	"subscribe.submitting": "Subscribing…",
	"subscribe.success": "You're subscribed.",
	"subscribe.successBody": "Welcome to Scriband. Watch your inbox for the next update.",
	"subscribe.error": "Could not subscribe. Please try again.",
	"subscribe.privacy": "We respect your privacy. Unsubscribe anytime.",
	"login.subtitle": "Sign in with your admin account to open the content dashboard.",
	"login.email": "Email or username",
	"login.emailPlaceholder": "you@example.com",
	"login.password": "Password",
	"login.passwordPlaceholder": "Your password",
	"login.adminHint": "Only administrator accounts can open the dashboard.",
	"login.backHome": "← Back to home",
	"admin.title": "Content",
	"admin.subtitle": "Create, edit and review blog posts.",
	"admin.nav.posts": "Posts",
	"admin.nav.projects": "Projects",
	"admin.nav.comments": "Comments",
	"admin.nav.subscribers": "Subscribers",
	"admin.nav.analytics": "Analytics",
	"admin.nav.settings": "Settings",
	"admin.nav.viewSite": "View site",
	"admin.logout": "Sign out",
	"admin.accessRequired": "Admin access required",
	"admin.accessBody": "Sign in with an administrator account to manage content.",
	"admin.refresh": "Refresh",
	"admin.searchPlaceholder": "Search posts…",
	"admin.loading": "Loading posts…",
	"admin.empty": "No posts found.",
	"admin.col.title": "Title",
	"admin.col.category": "Category",
	"admin.col.status": "Status",
	"admin.col.date": "Published",
	"site.description": "Thoughts, stories and ideas from Scriband.",
	"home.heading": "Liberta Platform",
	"home.tagline": "Learn something new. Try it yourself. Build something better.",
	"home.latest": "Latest posts",
	"home.viewAll": "View all posts →",
	"home.empty": "No posts published yet.",
	"blog.empty": "No posts yet. Check back soon.",
	"about.body":
		"Scriband publishes stories, ideas, and research-minded writing. This site shares posts from our editorial backend and is available in multiple languages for navigation and interface copy.",
	"projects.title": "Project list",
	"projects.subtitle": "Products and work in progress from Scriband and partner companies.",
	"projects.empty": "No projects published yet.",
	"companies.title": "Companies",
	"companies.subtitle": "Organizations behind the projects on Scriband.",
	"companies.empty": "No companies listed yet.",
	"categories.title": "Categories",
	"categories.subtitle": "Explore articles by topic",
	"categories.articleOne": "article",
	"categories.articleMany": "articles",
	"categories.viewAll": "View all {count} articles →",
	"contact.intro":
		"Have a question, suggestion, or just want to say hello? We'd love to hear from you. Fill out the form below or reach out through any of our contact channels.",
	"contact.name": "Name *",
	"contact.namePlaceholder": "Your full name",
	"contact.email": "Email *",
	"contact.emailPlaceholder": "your.email@example.com",
	"contact.subject": "Subject *",
	"contact.subjectPlaceholder": "Select a subject",
	"contact.subjectGeneral": "General Inquiry",
	"contact.subjectFeedback": "Feedback",
	"contact.subjectSupport": "Technical Support",
	"contact.subjectCollaboration": "Collaboration",
	"contact.subjectOther": "Other",
	"contact.message": "Message *",
	"contact.messageHint": "Please be as detailed as possible",
	"contact.messagePlaceholder": "Tell us what's on your mind… Use the toolbar to format your message.",
	"contact.send": "Send Message",
	"contact.sending": "Sending…",
	"contact.otherWays": "Other Ways to Reach Us",
	"contact.emailLabel": "Email",
	"contact.success": "✓ Thank you for your message! We'll get back to you soon.",
	"contact.error": "✗ Something went wrong. Please try again or contact us directly via email.",
	"contact.messageRequired": "✗ Please enter a message.",
	"comments.title": "Responses",
	"comments.placeholder": "What are your thoughts?",
	"comments.respond": "Respond",
	"comments.empty": "No responses yet. Be the first to share your thoughts.",
	"comments.reply": "Reply",
	"comments.cancel": "Cancel",
	"comments.replyingTo": "Replying to:",
	"comments.characters": "characters",
	"comments.draftSaved": "Draft saved",
	"comments.draftRestored": "Draft restored",
	"comments.errorLoad": "Could not load comments.",
	"comments.errorPost": "Could not post your comment.",
	"comments.errorEmpty": "Please enter a comment.",
	"post.minRead": "min read",
	"post.updated": "Last updated on",
	"post.edit": "Edit post",
	"post.share": "Share this article",
	"post.shareX": "Share on X",
	"post.shareFacebook": "Share on Facebook",
	"post.shareLinkedIn": "Share on LinkedIn",
	"post.copyLink": "Copy Link",
	"post.copied": "Copied!",
	"post.copyCode": "Copy",
	"post.viewImage": "View image",
	"post.downloadImage": "Download",
	"post.closeImage": "Close",
	"post.author": "Author",
	"post.authorBio": "Writer, developer, and content creator sharing insights on technology and design.",
	"comments.guest": "Guest",
	"comments.user": "User",
	"translate.show": "Translate content",
	"translate.hide": "Show original",
	"translate.loading": "Translating…",
	"translate.error": "Could not translate this content.",
	"content.untitled": "Untitled article",
	"content.general": "General",
	"cookie.title": "We use cookies",
	"cookie.p1a":
		"If you agree, we use cookies and similar technologies to store or access information on your device and to integrate, measure, and display content and services from third parties, including personalized advertising. Data may be shared with third parties (including outside the EU) and individual usage profiles may be created across websites and devices. A detailed description of these technologies is available in our ",
	"cookie.p1b": ". Your consent is voluntary and can be withdrawn at any time in the ",
	"cookie.p1c": ".",
	"cookie.p2a": "If you click ",
	"cookie.p2b":
		", you agree to the use of cookies as described, including storing and accessing information on your device and the subsequent processing of personal data.",
	"cookie.p3a": "If you click ",
	"cookie.p3b":
		", only cookies that support basic functions (for example a shopping cart) and that store your consent choice will be used.",
	"cookie.p4a": "If you click ",
	"cookie.p4b": ", you can manage your preferences.",
	"cookie.privacy": "Privacy Policy",
	"cookie.cookies": "Cookie Policy",
	"cookie.legal": "Legal notice",
	"cookie.necessary": "Necessary only",
	"cookie.settings": "Settings",
	"cookie.accept": "Accept",
	"cookie.close": "Close",
	"footer.rights": "All rights reserved.",
	"footer.description": "Sharing insights, stories, and ideas on technology, design, and innovation.",
	"footer.learnTitle": "Learn With Us",
	"footer.learnBody":
		"Whether you're improving your programming skills, exploring a new technology, or looking for practical solutions to development problems, this blog is built to make learning simple, practical, and useful.",
	"footer.curiousTitle": "Stay Curious",
	"footer.curiousBody": "Learn something new. Try it yourself. Build something better.",
	"toc.label": "Table of contents",
	"lang.switch": "Switch language",
	"search.title": "Search articles",
	"search.description": "Search Liberttin blog articles",
	"search.button": "Search",
	"search.placeholder": "Search articles…",
	"search.close": "Close search",
	"search.hint": "Enter a search term using the search icon in the header.",
	"search.noResults": "No articles matched your search.",
	"search.resultsFor": "Results for",
	"search.countOne": "1 article found",
	"search.countMany": "articles found",
	"notFound.title": "Page not found",
	"notFound.description": "The page you are looking for does not exist or may have been moved.",
	"notFound.home": "Back to home",
	"notFound.blog": "Browse articles",
};

const fr: Record<UiKey, string> = {
	...en,
	"nav.home": "Accueil",
	"nav.blog": "Blog",
	"nav.about": "À propos",
	"nav.platform": "Liberta Platform",
	"nav.projects": "Liste des projets",
	"nav.companies": "Entreprises",
	"nav.connect": "Réseaux",
	"nav.contact": "Contact",
	"nav.policies": "Politiques",
	"nav.categories": "Catégories",
	"nav.menu": "Menu",
	"site.description": "Pensées, histoires et idées de Scriband.",
	"home.heading": "Liberta Platform",
	"home.tagline": "Apprenez quelque chose de nouveau. Essayez par vous-même. Construisez mieux.",
	"home.latest": "Derniers articles",
	"home.viewAll": "Voir tous les articles →",
	"home.empty": "Aucun article publié pour le moment.",
	"blog.empty": "Aucun article pour le moment. Revenez bientôt.",
	"about.body":
		"Scriband publie des histoires, des idées et des écrits de recherche. Ce site partage les articles de notre backend éditorial et est disponible en plusieurs langues pour la navigation et l’interface.",
	"categories.title": "Catégories",
	"categories.subtitle": "Explorez les articles par thème",
	"categories.articleOne": "article",
	"categories.articleMany": "articles",
	"categories.viewAll": "Voir les {count} articles →",
	"contact.intro":
		"Une question, une suggestion, ou simplement un bonjour ? Nous serions ravis de vous lire. Remplissez le formulaire ci-dessous ou contactez-nous via l’un de nos canaux.",
	"contact.name": "Nom *",
	"contact.namePlaceholder": "Votre nom complet",
	"contact.email": "E-mail *",
	"contact.emailPlaceholder": "votre.email@exemple.com",
	"contact.subject": "Sujet *",
	"contact.subjectPlaceholder": "Choisir un sujet",
	"contact.subjectGeneral": "Demande générale",
	"contact.subjectFeedback": "Retour",
	"contact.subjectSupport": "Support technique",
	"contact.subjectCollaboration": "Collaboration",
	"contact.subjectOther": "Autre",
	"contact.message": "Message *",
	"contact.messageHint": "Soyez aussi précis que possible",
	"contact.messagePlaceholder": "Dites-nous ce que vous avez en tête… Utilisez la barre d’outils pour formater votre message.",
	"contact.send": "Envoyer le message",
	"contact.sending": "Envoi…",
	"contact.otherWays": "Autres moyens de nous joindre",
	"contact.emailLabel": "E-mail",
	"contact.success": "✓ Merci pour votre message ! Nous vous répondrons bientôt.",
	"contact.error": "✗ Une erreur s’est produite. Réessayez ou contactez-nous directement par e-mail.",
	"contact.messageRequired": "✗ Veuillez saisir un message.",
	"comments.title": "Réponses",
	"comments.placeholder": "Quelles sont vos pensées ?",
	"comments.respond": "Répondre",
	"comments.empty": "Aucune réponse pour le moment. Soyez le premier à partager.",
	"comments.reply": "Répondre",
	"comments.cancel": "Annuler",
	"comments.replyingTo": "Réponse à :",
	"comments.characters": "caractères",
	"comments.draftSaved": "Brouillon enregistré",
	"comments.draftRestored": "Brouillon restauré",
	"comments.errorLoad": "Impossible de charger les commentaires.",
	"comments.errorPost": "Impossible de publier votre commentaire.",
	"comments.errorEmpty": "Veuillez saisir un commentaire.",
	"post.minRead": "min de lecture",
	"post.updated": "Dernière mise à jour le",
	"post.edit": "Modifier l’article",
	"post.share": "Partager cet article",
	"post.shareX": "Partager sur X",
	"post.shareFacebook": "Partager sur Facebook",
	"post.shareLinkedIn": "Partager sur LinkedIn",
	"post.copyLink": "Copier le lien",
	"post.copied": "Copié !",
	"post.copyCode": "Copier",
	"post.author": "Auteur",
	"post.authorBio": "Rédacteur, développeur et créateur de contenu partageant des idées sur la technologie et le design.",
	"comments.guest": "Invité",
	"comments.user": "Utilisateur",
	"translate.show": "Traduire le contenu",
	"translate.hide": "Afficher l’original",
	"translate.loading": "Traduction…",
	"translate.error": "Impossible de traduire ce contenu.",
	"content.untitled": "Article sans titre",
	"content.general": "Général",
	"cookie.title": "Nous utilisons des cookies",
	"cookie.p1a":
		"Si vous acceptez, nous utilisons des cookies et des technologies similaires pour stocker ou lire des informations sur votre appareil et pour intégrer, mesurer et afficher des contenus et services de tiers, y compris de la publicité personnalisée. Des données peuvent être transmises à des tiers (y compris hors UE) et des profils d’utilisation individuels peuvent être créés d’un site et d’un appareil à l’autre. Une description détaillée de ces technologies figure dans notre ",
	"cookie.p1b": ". Votre consentement est libre et peut être retiré à tout moment dans la ",
	"cookie.p1c": ".",
	"cookie.p2a": "Si vous cliquez sur ",
	"cookie.p2b":
		", vous acceptez l’utilisation des cookies telle que décrite, y compris le stockage et la lecture d’informations sur votre appareil ainsi que le traitement ultérieur de données personnelles.",
	"cookie.p3a": "Si vous cliquez sur ",
	"cookie.p3b":
		", seuls les cookies nécessaires aux fonctions de base (par exemple un panier) et ceux qui enregistrent votre choix de consentement seront utilisés.",
	"cookie.p4a": "Si vous cliquez sur ",
	"cookie.p4b": ", vous pouvez gérer vos préférences.",
	"cookie.privacy": "Politique de confidentialité",
	"cookie.cookies": "Politique relative aux cookies",
	"cookie.legal": "Mentions légales",
	"cookie.necessary": "Nécessaires uniquement",
	"cookie.settings": "Paramètres",
	"cookie.accept": "Accepter",
	"cookie.close": "Fermer",
	"footer.rights": "Tous droits réservés.",
	"footer.description": "Partage d’idées, d’histoires et de réflexions sur la technologie, le design et l’innovation.",
	"toc.label": "Table des matières",
	"lang.switch": "Changer de langue",
	"search.title": "Rechercher des articles",
	"search.description": "Rechercher des articles sur Liberttin",
	"search.button": "Rechercher",
	"search.placeholder": "Rechercher des articles…",
	"search.close": "Fermer la recherche",
	"search.hint": "Saisissez un terme via l’icône de recherche dans l’en-tête.",
	"search.noResults": "Aucun article ne correspond à votre recherche.",
	"search.resultsFor": "Résultats pour",
	"search.countOne": "1 article trouvé",
	"search.countMany": "articles trouvés",
	"notFound.title": "Page introuvable",
	"notFound.description": "La page que vous recherchez n’existe pas ou a été déplacée.",
	"notFound.home": "Retour à l’accueil",
	"notFound.blog": "Voir les articles",
};

const ar: Record<UiKey, string> = {
	...en,
	"nav.home": "الرئيسية",
	"nav.blog": "المدونة",
	"nav.about": "حول",
	"nav.contact": "اتصل",
	"nav.policies": "السياسات",
	"nav.categories": "الفئات",
	"nav.menu": "القائمة",
	"nav.platform": "منصة ليبرتا",
	"nav.projects": "قائمة المشاريع",
	"nav.companies": "الشركات",
	"nav.connect": "تواصل",
	"site.description": "أفكار وقصص ورؤى من ليبرتّا.",
	"home.heading": "منصة ليبرتا",
	"home.tagline": "تعلّم شيئًا جديدًا. جرّب بنفسك. ابنِ شيئًا أفضل.",
	"home.latest": "أحدث المقالات",
	"home.viewAll": "عرض كل المقالات ←",
	"home.empty": "لا توجد مقالات منشورة بعد.",
	"blog.empty": "لا توجد مقالات بعد. عد قريبًا.",
	"about.body":
		"تنشر ليبرتّا قصصًا وأفكارًا وكتابات بحثية. يشارك هذا الموقع مقالات من نظامنا التحريري، وهو متاح بعدة لغات للتنقل وواجهة المستخدم.",
	"categories.title": "الفئات",
	"categories.subtitle": "استكشف المقالات حسب الموضوع",
	"categories.articleOne": "مقال",
	"categories.articleMany": "مقالات",
	"categories.viewAll": "عرض جميع المقالات ({count}) ←",
	"contact.intro":
		"هل لديك سؤال أو اقتراح أو تريد فقط إلقاء التحية؟ يسعدنا سماعك. املأ النموذج أدناه أو تواصل معنا عبر أي من قنوات الاتصال.",
	"contact.name": "الاسم *",
	"contact.namePlaceholder": "اسمك الكامل",
	"contact.email": "البريد الإلكتروني *",
	"contact.emailPlaceholder": "your.email@example.com",
	"contact.subject": "الموضوع *",
	"contact.subjectPlaceholder": "اختر موضوعًا",
	"contact.subjectGeneral": "استفسار عام",
	"contact.subjectFeedback": "ملاحظات",
	"contact.subjectSupport": "دعم فني",
	"contact.subjectCollaboration": "تعاون",
	"contact.subjectOther": "أخرى",
	"contact.message": "الرسالة *",
	"contact.messageHint": "يرجى تقديم أكبر قدر ممكن من التفاصيل",
	"contact.messagePlaceholder": "أخبرنا بما يدور في ذهنك… استخدم شريط الأدوات لتنسيق رسالتك.",
	"contact.send": "إرسال الرسالة",
	"contact.sending": "جارٍ الإرسال…",
	"contact.otherWays": "طرق أخرى للتواصل معنا",
	"contact.emailLabel": "البريد الإلكتروني",
	"contact.success": "✓ شكرًا لرسالتك! سنعود إليك قريبًا.",
	"contact.error": "✗ حدث خطأ ما. حاول مرة أخرى أو تواصل معنا مباشرة عبر البريد الإلكتروني.",
	"contact.messageRequired": "✗ يرجى إدخال رسالة.",
	"comments.title": "الردود",
	"comments.placeholder": "ما رأيك؟",
	"comments.respond": "رد",
	"comments.empty": "لا توجد ردود بعد. كن أول من يشارك.",
	"comments.reply": "رد",
	"comments.cancel": "إلغاء",
	"comments.replyingTo": "الرد على:",
	"comments.characters": "حرفًا",
	"comments.draftSaved": "تم حفظ المسودة",
	"comments.draftRestored": "تمت استعادة المسودة",
	"comments.errorLoad": "تعذر تحميل التعليقات.",
	"comments.errorPost": "تعذر نشر تعليقك.",
	"comments.errorEmpty": "يرجى إدخال تعليق.",
	"post.minRead": "دقيقة قراءة",
	"post.updated": "آخر تحديث في",
	"post.share": "شارك هذا المقال",
	"post.shareX": "مشاركة على X",
	"post.shareFacebook": "مشاركة على فيسبوك",
	"post.shareLinkedIn": "مشاركة على لينكدإن",
	"post.copyLink": "نسخ الرابط",
	"post.copied": "تم النسخ!",
	"post.copyCode": "نسخ",
	"post.author": "الكاتب",
	"post.authorBio": "كاتب ومطوّر ومنشئ محتوى يشارك رؤى حول التقنية والتصميم.",
	"comments.guest": "زائر",
	"comments.user": "مستخدم",
	"translate.show": "ترجمة المحتوى",
	"translate.hide": "عرض الأصل",
	"translate.loading": "جارٍ الترجمة…",
	"translate.error": "تعذر ترجمة هذا المحتوى.",
	"content.untitled": "مقال بدون عنوان",
	"content.general": "عام",
	"cookie.title": "نستخدم ملفات تعريف الارتباط",
	"cookie.p1a":
		"إذا وافقت، نستخدم ملفات تعريف الارتباط وتقنيات مشابهة لتخزين المعلومات على جهازك أو قراءتها، ودمج وقياس وعرض محتويات وخدمات من أطراف ثالثة، بما في ذلك الإعلانات المخصصة. قد تُنقل البيانات إلى أطراف ثالثة (بما في ذلك خارج الاتحاد الأوروبي) وقد تُنشأ ملفات تعريف استخدام فردية عبر المواقع والأجهزة. تجد وصفاً مفصلاً لهذه التقنيات في ",
	"cookie.p1b": ". موافقتك اختيارية ويمكن سحبها في أي وقت من ",
	"cookie.p1c": ".",
	"cookie.p2a": "إذا نقرت ",
	"cookie.p2b":
		"، فإنك توافق على استخدام ملفات تعريف الارتباط كما هو موضح، بما في ذلك تخزين المعلومات على جهازك وقراءتها والمعالجة اللاحقة للبيانات الشخصية.",
	"cookie.p3a": "إذا نقرت ",
	"cookie.p3b":
		"، تُستخدم فقط ملفات تعريف الارتباط اللازمة للوظائف الأساسية (مثل سلة التسوق) وتلك التي تحفظ قرار موافقتك.",
	"cookie.p4a": "إذا نقرت ",
	"cookie.p4b": "، يمكنك إدارة تفضيلاتك.",
	"cookie.privacy": "سياسة الخصوصية",
	"cookie.cookies": "سياسة ملفات تعريف الارتباط",
	"cookie.legal": "البيانات القانونية",
	"cookie.necessary": "الضرورية فقط",
	"cookie.settings": "الإعدادات",
	"cookie.accept": "قبول",
	"cookie.close": "إغلاق",
	"footer.rights": "جميع الحقوق محفوظة.",
	"footer.description": "نشارك رؤى وقصصًا وأفكارًا حول التقنية والتصميم والابتكار.",
	"toc.label": "جدول المحتويات",
	"lang.switch": "تغيير اللغة",
	"search.title": "البحث في المقالات",
	"search.description": "ابحث في مقالات مدونة ليبرتّين",
	"search.button": "بحث",
	"search.placeholder": "ابحث في المقالات…",
	"search.close": "إغلاق البحث",
	"search.hint": "أدخل مصطلح بحث باستخدام أيقونة البحث في الرأس.",
	"search.noResults": "لا توجد مقالات مطابقة لبحثك.",
	"search.resultsFor": "نتائج البحث عن",
	"search.countOne": "تم العثور على مقال واحد",
	"search.countMany": "مقالات تم العثور عليها",
	"notFound.title": "الصفحة غير موجودة",
	"notFound.description": "الصفحة التي تبحث عنها غير موجودة أو ربما تم نقلها.",
	"notFound.home": "العودة إلى الرئيسية",
	"notFound.blog": "تصفح المقالات",
};

const es: Record<UiKey, string> = {
	...en,
	"nav.home": "Inicio",
	"nav.blog": "Blog",
	"nav.about": "Acerca de",
	"nav.contact": "Contacto",
	"nav.policies": "Políticas",
	"nav.categories": "Categorías",
	"nav.menu": "Menú",
	"nav.platform": "Liberta Platform",
	"nav.projects": "Lista de proyectos",
	"nav.companies": "Empresas",
	"nav.connect": "Conectar",
	"site.description": "Pensamientos, historias e ideas de Scriband.",
	"home.heading": "Liberta Platform",
	"home.tagline": "Aprende algo nuevo. Pruébalo tú mismo. Construye algo mejor.",
	"home.latest": "Últimos artículos",
	"home.viewAll": "Ver todos los artículos →",
	"home.empty": "Aún no hay artículos publicados.",
	"blog.empty": "Aún no hay artículos. Vuelve pronto.",
	"about.body":
		"Scriband publica historias, ideas y textos de investigación. Este sitio comparte artículos de nuestro backend editorial y está disponible en varios idiomas para la navegación y la interfaz.",
	"categories.title": "Categorías",
	"categories.subtitle": "Explora artículos por tema",
	"categories.articleOne": "artículo",
	"categories.articleMany": "artículos",
	"categories.viewAll": "Ver los {count} artículos →",
	"contact.intro":
		"¿Tienes una pregunta, sugerencia o solo quieres saludar? Nos encantaría saber de ti. Completa el formulario o contáctanos por cualquiera de nuestros canales.",
	"contact.name": "Nombre *",
	"contact.namePlaceholder": "Tu nombre completo",
	"contact.email": "Correo *",
	"contact.emailPlaceholder": "tu.email@ejemplo.com",
	"contact.subject": "Asunto *",
	"contact.subjectPlaceholder": "Selecciona un asunto",
	"contact.subjectGeneral": "Consulta general",
	"contact.subjectFeedback": "Comentarios",
	"contact.subjectSupport": "Soporte técnico",
	"contact.subjectCollaboration": "Colaboración",
	"contact.subjectOther": "Otro",
	"contact.message": "Mensaje *",
	"contact.messageHint": "Sé lo más detallado posible",
	"contact.messagePlaceholder": "Cuéntanos lo que tienes en mente… Usa la barra de herramientas para formatear.",
	"contact.send": "Enviar mensaje",
	"contact.sending": "Enviando…",
	"contact.otherWays": "Otras formas de contactarnos",
	"contact.emailLabel": "Correo",
	"contact.success": "✓ ¡Gracias por tu mensaje! Te responderemos pronto.",
	"contact.error": "✗ Algo salió mal. Inténtalo de nuevo o escríbenos por correo.",
	"contact.messageRequired": "✗ Por favor, escribe un mensaje.",
	"comments.title": "Respuestas",
	"comments.placeholder": "¿Qué piensas?",
	"comments.respond": "Responder",
	"comments.empty": "Aún no hay respuestas. Sé el primero en compartir.",
	"comments.reply": "Responder",
	"comments.cancel": "Cancelar",
	"comments.replyingTo": "Respondiendo a:",
	"comments.characters": "caracteres",
	"comments.draftSaved": "Borrador guardado",
	"comments.draftRestored": "Borrador restaurado",
	"comments.errorLoad": "No se pudieron cargar los comentarios.",
	"comments.errorPost": "No se pudo publicar tu comentario.",
	"comments.errorEmpty": "Por favor, escribe un comentario.",
	"comments.guest": "Invitado",
	"comments.user": "Usuario",
	"post.minRead": "min de lectura",
	"post.updated": "Última actualización el",
	"post.share": "Compartir este artículo",
	"post.shareX": "Compartir en X",
	"post.shareFacebook": "Compartir en Facebook",
	"post.shareLinkedIn": "Compartir en LinkedIn",
	"post.copyLink": "Copiar enlace",
	"post.copied": "¡Copiado!",
	"post.copyCode": "Copiar",
	"post.author": "Autor",
	"post.authorBio": "Escritor, desarrollador y creador de contenido que comparte ideas sobre tecnología y diseño.",
	"translate.show": "Traducir contenido",
	"translate.hide": "Mostrar original",
	"translate.loading": "Traduciendo…",
	"translate.error": "No se pudo traducir este contenido.",
	"content.untitled": "Artículo sin título",
	"content.general": "General",
	"cookie.title": "Usamos cookies",
	"cookie.p1a":
		"Si aceptas, usamos cookies y tecnologías similares para almacenar o leer información en tu dispositivo e integrar, medir y mostrar contenidos y servicios de terceros, incluida publicidad personalizada. Los datos pueden compartirse con terceros (también fuera de la UE) y pueden crearse perfiles de uso individuales entre sitios y dispositivos. Encontrarás una descripción detallada de estas tecnologías en nuestras ",
	"cookie.p1b": ". Tu consentimiento es voluntario y puede retirarse en cualquier momento en la ",
	"cookie.p1c": ".",
	"cookie.p2a": "Si haces clic en ",
	"cookie.p2b":
		", aceptas el uso de cookies descrito, incluido el almacenamiento y la lectura de información en tu dispositivo y el posterior tratamiento de datos personales.",
	"cookie.p3a": "Si haces clic en ",
	"cookie.p3b":
		", solo se usarán las cookies que admiten funciones básicas (por ejemplo, un carrito) y las que guardan tu decisión de consentimiento.",
	"cookie.p4a": "Si haces clic en ",
	"cookie.p4b": ", puedes gestionar tus preferencias.",
	"cookie.privacy": "Política de privacidad",
	"cookie.cookies": "Política de cookies",
	"cookie.legal": "Aviso legal",
	"cookie.necessary": "Solo necesarias",
	"cookie.settings": "Ajustes",
	"cookie.accept": "Aceptar",
	"cookie.close": "Cerrar",
	"footer.rights": "Todos los derechos reservados.",
	"footer.description": "Compartimos ideas, historias y reflexiones sobre tecnología, diseño e innovación.",
	"toc.label": "Tabla de contenidos",
	"lang.switch": "Cambiar idioma",
	"search.title": "Buscar artículos",
	"search.description": "Buscar artículos en Liberttin",
	"search.button": "Buscar",
	"search.placeholder": "Buscar artículos…",
	"search.close": "Cerrar búsqueda",
	"search.hint": "Introduce un término con el icono de búsqueda del encabezado.",
	"search.noResults": "Ningún artículo coincide con tu búsqueda.",
	"search.resultsFor": "Resultados para",
	"search.countOne": "1 artículo encontrado",
	"search.countMany": "artículos encontrados",
	"notFound.title": "Página no encontrada",
	"notFound.description": "La página que buscas no existe o puede haber sido movida.",
	"notFound.home": "Volver al inicio",
	"notFound.blog": "Ver artículos",
};

const de: Record<UiKey, string> = {
	...en,
	"nav.home": "Start",
	"nav.blog": "Blog",
	"nav.about": "Über uns",
	"nav.contact": "Kontakt",
	"nav.policies": "Richtlinien",
	"nav.categories": "Kategorien",
	"nav.menu": "Menü",
	"nav.platform": "Liberta Platform",
	"site.description": "Gedanken, Geschichten und Ideen von Scriband.",
	"home.heading": "Liberta Platform",
	"home.tagline": "Lernen Sie etwas Neues. Probieren Sie es selbst. Bauen Sie etwas Besseres.",
	"home.latest": "Neueste Beiträge",
	"home.viewAll": "Alle Beiträge ansehen →",
	"home.empty": "Noch keine Beiträge veröffentlicht.",
	"blog.empty": "Noch keine Beiträge. Schau bald wieder vorbei.",
	"about.body":
		"Scriband veröffentlicht Geschichten, Ideen und forschungsnahe Texte. Diese Seite teilt Beiträge aus unserem redaktionellen Backend und ist in mehreren Sprachen für Navigation und Oberfläche verfügbar.",
	"categories.title": "Kategorien",
	"categories.subtitle": "Artikel nach Thema entdecken",
	"categories.articleOne": "Artikel",
	"categories.articleMany": "Artikel",
	"categories.viewAll": "Alle {count} Artikel ansehen →",
	"contact.intro":
		"Eine Frage, ein Vorschlag oder einfach ein Hallo? Wir freuen uns von dir zu hören. Fülle das Formular aus oder kontaktiere uns über einen unserer Kanäle.",
	"contact.name": "Name *",
	"contact.namePlaceholder": "Dein vollständiger Name",
	"contact.email": "E-Mail *",
	"contact.emailPlaceholder": "deine.email@beispiel.com",
	"contact.subject": "Betreff *",
	"contact.subjectPlaceholder": "Betreff wählen",
	"contact.subjectGeneral": "Allgemeine Anfrage",
	"contact.subjectFeedback": "Feedback",
	"contact.subjectSupport": "Technischer Support",
	"contact.subjectCollaboration": "Zusammenarbeit",
	"contact.subjectOther": "Sonstiges",
	"contact.message": "Nachricht *",
	"contact.messageHint": "Bitte so detailliert wie möglich",
	"contact.messagePlaceholder": "Erzähl uns, was dich beschäftigt… Nutze die Toolbar zum Formatieren.",
	"contact.send": "Nachricht senden",
	"contact.sending": "Wird gesendet…",
	"contact.otherWays": "Andere Kontaktmöglichkeiten",
	"contact.emailLabel": "E-Mail",
	"contact.success": "✓ Danke für deine Nachricht! Wir melden uns bald.",
	"contact.error": "✗ Etwas ist schiefgelaufen. Bitte erneut versuchen oder uns per E-Mail kontaktieren.",
	"contact.messageRequired": "✗ Bitte eine Nachricht eingeben.",
	"comments.title": "Antworten",
	"comments.placeholder": "Was denkst du?",
	"comments.respond": "Antworten",
	"comments.empty": "Noch keine Antworten. Sei der Erste.",
	"comments.reply": "Antworten",
	"comments.cancel": "Abbrechen",
	"comments.replyingTo": "Antwort an:",
	"comments.characters": "Zeichen",
	"comments.draftSaved": "Entwurf gespeichert",
	"comments.draftRestored": "Entwurf wiederhergestellt",
	"comments.errorLoad": "Kommentare konnten nicht geladen werden.",
	"comments.errorPost": "Kommentar konnte nicht veröffentlicht werden.",
	"comments.errorEmpty": "Bitte einen Kommentar eingeben.",
	"comments.guest": "Gast",
	"comments.user": "Benutzer",
	"post.minRead": "Min. Lesezeit",
	"post.updated": "Zuletzt aktualisiert am",
	"post.share": "Diesen Artikel teilen",
	"post.shareX": "Auf X teilen",
	"post.shareFacebook": "Auf Facebook teilen",
	"post.shareLinkedIn": "Auf LinkedIn teilen",
	"post.copyLink": "Link kopieren",
	"post.copied": "Kopiert!",
	"post.copyCode": "Kopieren",
	"post.author": "Autor",
	"post.authorBio": "Autor, Entwickler und Content Creator mit Einblicken zu Technologie und Design.",
	"translate.show": "Inhalt übersetzen",
	"translate.hide": "Original anzeigen",
	"translate.loading": "Wird übersetzt…",
	"translate.error": "Dieser Inhalt konnte nicht übersetzt werden.",
	"content.untitled": "Unbenannter Artikel",
	"content.general": "Allgemein",
	"cookie.title": "Wir nutzen Cookies",
	"cookie.p1a":
		"Wenn Sie zustimmen, verwenden wir Cookies und ähnliche Technologien, um Informationen auf Ihrem Endgerät zu speichern bzw. auszulesen sowie Inhalte und Dienste von Drittanbietern zu integrieren, zu messen sowie personalisierte Werbung zu schalten. Dabei können Daten an Dritte weitergegeben werden (auch außerhalb der EU) und individuelle Nutzungsprofile über Websites und Geräte hinweg erstellt werden. Eine detaillierte Beschreibung dieser Technologien finden Sie in unseren ",
	"cookie.p1b": ". Ihre Zustimmung ist freiwillig und kann jederzeit in der ",
	"cookie.p1c": " widerrufen werden.",
	"cookie.p2a": "Wenn Sie ",
	"cookie.p2b":
		" klicken, stimmen Sie der Verwendung von Cookies wie beschrieben zu, einschließlich der Speicherung und des Auslesens von Informationen auf Ihrem Endgerät sowie der anschließenden Verarbeitung personenbezogener Daten.",
	"cookie.p3a": "Wenn Sie ",
	"cookie.p3b":
		" klicken, werden nur die Cookies verwendet, die grundlegende Funktionen unterstützen (z.B. den Warenkorb) und die Ihre Einwilligungsentscheidung speichern.",
	"cookie.p4a": "Wenn Sie ",
	"cookie.p4b": " klicken, können Sie Ihre Präferenzen verwalten.",
	"cookie.privacy": "Datenschutzerklärung",
	"cookie.cookies": "Cookie Richtlinien",
	"cookie.legal": "Impressum",
	"cookie.necessary": "Nur notwendige",
	"cookie.settings": "Einstellungen",
	"cookie.accept": "Akzeptieren",
	"cookie.close": "Schließen",
	"footer.rights": "Alle Rechte vorbehalten.",
	"footer.description": "Einblicke, Geschichten und Ideen zu Technologie, Design und Innovation.",
	"toc.label": "Inhaltsverzeichnis",
	"lang.switch": "Sprache wechseln",
	"search.title": "Artikel suchen",
	"search.description": "Artikel auf Liberttin durchsuchen",
	"search.button": "Suchen",
	"search.placeholder": "Artikel suchen…",
	"search.close": "Suche schließen",
	"search.hint": "Geben Sie einen Suchbegriff über das Suchsymbol in der Kopfzeile ein.",
	"search.noResults": "Keine Artikel gefunden.",
	"search.resultsFor": "Ergebnisse für",
	"search.countOne": "1 Artikel gefunden",
	"search.countMany": "Artikel gefunden",
	"notFound.title": "Seite nicht gefunden",
	"notFound.description": "Die gesuchte Seite existiert nicht oder wurde verschoben.",
	"notFound.home": "Zur Startseite",
	"notFound.blog": "Artikel durchsuchen",
};

const pt: Record<UiKey, string> = {
	...en,
	"nav.home": "Início",
	"nav.blog": "Blog",
	"nav.about": "Sobre",
	"nav.contact": "Contato",
	"nav.policies": "Políticas",
	"nav.categories": "Categorias",
	"nav.menu": "Menu",
	"nav.platform": "Liberta Platform",
	"nav.projects": "Lista de projetos",
	"nav.companies": "Empresas",
	"nav.connect": "Conectar",
	"site.description": "Pensamentos, histórias e ideias da Scriband.",
	"home.heading": "Liberta Platform",
	"home.tagline": "Aprenda algo novo. Experimente você mesmo. Construa algo melhor.",
	"home.latest": "Últimos artigos",
	"home.viewAll": "Ver todos os artigos →",
	"home.empty": "Ainda não há artigos publicados.",
	"blog.empty": "Ainda não há artigos. Volte em breve.",
	"about.body":
		"A Scriband publica histórias, ideias e textos de pesquisa. Este site compartilha artigos do nosso backend editorial e está disponível em vários idiomas para navegação e interface.",
	"categories.title": "Categorias",
	"categories.subtitle": "Explore artigos por tema",
	"categories.articleOne": "artigo",
	"categories.articleMany": "artigos",
	"categories.viewAll": "Ver todos os {count} artigos →",
	"contact.intro":
		"Tem uma pergunta, sugestão ou só quer dizer olá? Adoraríamos ouvir você. Preencha o formulário ou fale conosco por qualquer canal.",
	"contact.name": "Nome *",
	"contact.namePlaceholder": "Seu nome completo",
	"contact.email": "E-mail *",
	"contact.emailPlaceholder": "seu.email@exemplo.com",
	"contact.subject": "Assunto *",
	"contact.subjectPlaceholder": "Selecione um assunto",
	"contact.subjectGeneral": "Consulta geral",
	"contact.subjectFeedback": "Feedback",
	"contact.subjectSupport": "Suporte técnico",
	"contact.subjectCollaboration": "Colaboração",
	"contact.subjectOther": "Outro",
	"contact.message": "Mensagem *",
	"contact.messageHint": "Seja o mais detalhado possível",
	"contact.messagePlaceholder": "Conte-nos o que está pensando… Use a barra de ferramentas para formatar.",
	"contact.send": "Enviar mensagem",
	"contact.sending": "Enviando…",
	"contact.otherWays": "Outras formas de contato",
	"contact.emailLabel": "E-mail",
	"contact.success": "✓ Obrigado pela mensagem! Responderemos em breve.",
	"contact.error": "✗ Algo deu errado. Tente novamente ou escreva-nos por e-mail.",
	"contact.messageRequired": "✗ Por favor, digite uma mensagem.",
	"comments.title": "Respostas",
	"comments.placeholder": "O que você pensa?",
	"comments.respond": "Responder",
	"comments.empty": "Ainda não há respostas. Seja o primeiro.",
	"comments.reply": "Responder",
	"comments.cancel": "Cancelar",
	"comments.replyingTo": "Respondendo a:",
	"comments.characters": "caracteres",
	"comments.draftSaved": "Rascunho salvo",
	"comments.draftRestored": "Rascunho restaurado",
	"comments.errorLoad": "Não foi possível carregar os comentários.",
	"comments.errorPost": "Não foi possível publicar seu comentário.",
	"comments.errorEmpty": "Por favor, digite um comentário.",
	"comments.guest": "Convidado",
	"comments.user": "Usuário",
	"post.minRead": "min de leitura",
	"post.updated": "Última atualização em",
	"post.share": "Compartilhar este artigo",
	"post.shareX": "Compartilhar no X",
	"post.shareFacebook": "Compartilhar no Facebook",
	"post.shareLinkedIn": "Compartilhar no LinkedIn",
	"post.copyLink": "Copiar link",
	"post.copied": "Copiado!",
	"post.copyCode": "Copiar",
	"post.author": "Autor",
	"post.authorBio": "Escritor, desenvolvedor e criador de conteúdo compartilhando ideias sobre tecnologia e design.",
	"translate.show": "Traduzir conteúdo",
	"translate.hide": "Mostrar original",
	"translate.loading": "Traduzindo…",
	"translate.error": "Não foi possível traduzir este conteúdo.",
	"content.untitled": "Artigo sem título",
	"content.general": "Geral",
	"cookie.title": "Usamos cookies",
	"cookie.p1a":
		"Se você concordar, usamos cookies e tecnologias semelhantes para armazenar ou ler informações no seu dispositivo e para integrar, medir e exibir conteúdos e serviços de terceiros, incluindo publicidade personalizada. Dados podem ser compartilhados com terceiros (também fora da UE) e perfis de uso individuais podem ser criados entre sites e dispositivos. Uma descrição detalhada dessas tecnologias está em nossas ",
	"cookie.p1b": ". Seu consentimento é voluntário e pode ser retirado a qualquer momento na ",
	"cookie.p1c": ".",
	"cookie.p2a": "Se você clicar em ",
	"cookie.p2b":
		", concorda com o uso de cookies conforme descrito, incluindo o armazenamento e a leitura de informações no seu dispositivo e o posterior tratamento de dados pessoais.",
	"cookie.p3a": "Se você clicar em ",
	"cookie.p3b":
		", serão usados apenas os cookies que suportam funções básicas (por exemplo, um carrinho) e os que armazenam a sua decisão de consentimento.",
	"cookie.p4a": "Se você clicar em ",
	"cookie.p4b": ", você pode gerenciar suas preferências.",
	"cookie.privacy": "Política de privacidade",
	"cookie.cookies": "Política de cookies",
	"cookie.legal": "Aviso legal",
	"cookie.necessary": "Apenas necessárias",
	"cookie.settings": "Configurações",
	"cookie.accept": "Aceitar",
	"cookie.close": "Fechar",
	"footer.rights": "Todos os direitos reservados.",
	"footer.description": "Compartilhamos ideias, histórias e reflexões sobre tecnologia, design e inovação.",
	"toc.label": "Índice",
	"lang.switch": "Mudar idioma",
	"search.title": "Pesquisar artigos",
	"search.description": "Pesquisar artigos no Liberttin",
	"search.button": "Pesquisar",
	"search.placeholder": "Pesquisar artigos…",
	"search.close": "Fechar pesquisa",
	"search.hint": "Digite um termo usando o ícone de pesquisa no cabeçalho.",
	"search.noResults": "Nenhum artigo corresponde à sua pesquisa.",
	"search.resultsFor": "Resultados para",
	"search.countOne": "1 artigo encontrado",
	"search.countMany": "artigos encontrados",
	"notFound.title": "Página não encontrada",
	"notFound.description": "A página que você procura não existe ou pode ter sido movida.",
	"notFound.home": "Voltar ao início",
	"notFound.blog": "Ver artigos",
};

/** Full dictionaries for all locales (fall back to English for incomplete ones). */
const dictionaries: Record<Locale, Record<UiKey, string>> = {
	en,
	fr,
	es,
	de,
	pt,
	ar,
	ru: {
		...en,
		"nav.home": "Главная",
		"nav.blog": "Блог",
		"nav.about": "О нас",
		"nav.contact": "Контакт",
		"nav.policies": "Политика",
		"nav.categories": "Категории",
		"nav.menu": "Меню",
		"nav.platform": "Liberta Platform",
		"nav.projects": "Список проектов",
		"nav.companies": "Компании",
		"nav.connect": "Связаться",
		"site.description": "Мысли, истории и идеи от Scriband.",
		"lang.switch": "Сменить язык",
		"toc.label": "Содержание",
		"comments.title": "Ответы",
		"comments.placeholder": "Что вы думаете?",
		"comments.respond": "Ответить",
		"comments.empty": "Пока нет ответов. Будьте первым.",
		"comments.reply": "Ответить",
		"comments.cancel": "Отмена",
		"comments.guest": "Гость",
		"comments.user": "Пользователь",
		"home.heading": "Liberta Platform",
		"home.tagline": "Узнайте что-то новое. Попробуйте сами. Создайте что-то лучше.",
		"home.latest": "Последние записи",
		"home.viewAll": "Все записи →",
		"home.empty": "Пока нет опубликованных записей.",
		"blog.empty": "Пока нет записей. Загляните позже.",
		"post.minRead": "мин чтения",
		"post.share": "Поделиться статьёй",
		"post.copyLink": "Копировать ссылку",
		"post.copied": "Скопировано!",
		"post.author": "Автор",
		"translate.show": "Перевести содержимое",
		"translate.hide": "Показать оригинал",
		"translate.loading": "Перевод…",
		"translate.error": "Не удалось перевести этот контент.",
		"content.untitled": "Статья без названия",
		"content.general": "Общее",
		"footer.rights": "Все права защищены.",
		"footer.description": "Идеи, истории и размышления о технологиях, дизайне и инновациях.",
		"search.title": "Поиск статей",
		"search.button": "Искать",
		"search.placeholder": "Поиск статей…",
		"cookie.necessary": "Только необходимые",
		"cookie.settings": "Настройки",
		"cookie.accept": "Принять",
		"cookie.close": "Закрыть",
		"notFound.title": "Страница не найдена",
		"notFound.home": "На главную",
		"notFound.blog": "Смотреть статьи",
	},
	zh: {
		...en,
		"nav.home": "首页",
		"nav.blog": "博客",
		"nav.about": "关于",
		"nav.contact": "联系",
		"nav.policies": "政策",
		"nav.categories": "分类",
		"nav.menu": "菜单",
		"nav.platform": "Liberta Platform",
		"site.description": "来自 Scriband 的思考、故事与想法。",
		"lang.switch": "切换语言",
		"toc.label": "目录",
		"comments.title": "回复",
		"comments.placeholder": "你有什么想法？",
		"comments.respond": "回复",
		"comments.empty": "暂无回复。来做第一个分享的人。",
		"comments.reply": "回复",
		"comments.cancel": "取消",
		"comments.guest": "访客",
		"comments.user": "用户",
		"home.heading": "Liberta Platform",
		"home.tagline": "学点新东西。自己试试。做得更好。",
		"home.latest": "最新文章",
		"home.viewAll": "查看全部 →",
		"home.empty": "暂无已发布文章。",
		"blog.empty": "暂无文章，请稍后再来。",
		"post.minRead": "分钟阅读",
		"post.share": "分享本文",
		"post.copyLink": "复制链接",
		"post.copied": "已复制！",
		"post.author": "作者",
		"translate.show": "翻译内容",
		"translate.hide": "显示原文",
		"translate.loading": "翻译中…",
		"translate.error": "无法翻译此内容。",
		"content.untitled": "无标题文章",
		"content.general": "综合",
		"footer.rights": "保留所有权利。",
		"footer.description": "分享关于技术、设计与创新的见解与故事。",
		"search.title": "搜索文章",
		"search.button": "搜索",
		"search.placeholder": "搜索文章…",
		"cookie.necessary": "仅必要",
		"cookie.settings": "设置",
		"cookie.accept": "接受",
		"cookie.close": "关闭",
		"notFound.title": "页面未找到",
		"notFound.home": "返回首页",
		"notFound.blog": "浏览文章",
	},
	ja: {
		...en,
		"nav.home": "ホーム",
		"nav.blog": "ブログ",
		"nav.about": "概要",
		"nav.contact": "お問い合わせ",
		"nav.policies": "ポリシー",
		"nav.categories": "カテゴリー",
		"nav.menu": "メニュー",
		"nav.platform": "Liberta Platform",
		"site.description": "Scriband からの考え、物語、アイデア。",
		"lang.switch": "言語を切り替え",
		"toc.label": "目次",
		"comments.title": "返信",
		"comments.placeholder": "どう思いますか？",
		"comments.respond": "返信する",
		"comments.empty": "まだ返信はありません。最初の投稿者になりましょう。",
		"comments.reply": "返信",
		"comments.cancel": "キャンセル",
		"comments.guest": "ゲスト",
		"comments.user": "ユーザー",
		"home.heading": "Liberta Platform",
		"home.tagline": "新しいことを学ぶ。自分で試す。より良いものを作る。",
		"home.latest": "最新の投稿",
		"home.viewAll": "すべての投稿 →",
		"home.empty": "公開された投稿はまだありません。",
		"blog.empty": "投稿はまだありません。また後でチェックしてください。",
		"post.minRead": "分で読めます",
		"post.share": "この記事をシェア",
		"post.copyLink": "リンクをコピー",
		"post.copied": "コピーしました！",
		"post.author": "著者",
		"translate.show": "コンテンツを翻訳",
		"translate.hide": "原文を表示",
		"translate.loading": "翻訳中…",
		"translate.error": "このコンテンツを翻訳できませんでした。",
		"content.untitled": "無題の記事",
		"content.general": "一般",
		"footer.rights": "全著作権所有。",
		"footer.description": "テクノロジー、デザイン、イノベーションに関する洞察と物語を共有します。",
		"search.title": "記事を検索",
		"search.button": "検索",
		"search.placeholder": "記事を検索…",
		"cookie.necessary": "必須のみ",
		"cookie.settings": "設定",
		"cookie.accept": "同意する",
		"cookie.close": "閉じる",
		"notFound.title": "ページが見つかりません",
		"notFound.home": "ホームに戻る",
		"notFound.blog": "記事を見る",
	},
	hi: {
		...en,
		"nav.home": "होम",
		"nav.blog": "ब्लॉग",
		"nav.about": "परिचय",
		"nav.contact": "संपर्क",
		"nav.policies": "नीतियाँ",
		"nav.categories": "श्रेणियाँ",
		"nav.menu": "मेनू",
		"nav.platform": "Liberta Platform",
		"site.description": "Scriband से विचार, कहानियाँ और आइडिया।",
		"lang.switch": "भाषा बदलें",
		"toc.label": "विषय सूची",
		"comments.title": "प्रतिक्रियाएँ",
		"comments.placeholder": "आप क्या सोचते हैं?",
		"comments.respond": "जवाब दें",
		"comments.empty": "अभी कोई प्रतिक्रिया नहीं। पहले साझा करने वाले बनें।",
		"comments.reply": "जवाब",
		"comments.cancel": "रद्द करें",
		"comments.guest": "अतिथि",
		"comments.user": "उपयोगकर्ता",
		"home.heading": "Liberta Platform",
		"home.tagline": "कुछ नया सीखें। खुद आज़माएँ। बेहतर बनाएँ।",
		"home.latest": "नवीनतम पोस्ट",
		"home.viewAll": "सभी पोस्ट देखें →",
		"home.empty": "अभी कोई पोस्ट प्रकाशित नहीं हुई।",
		"blog.empty": "अभी कोई पोस्ट नहीं। जल्द वापस आएँ।",
		"post.minRead": "मिनट पढ़ें",
		"post.share": "यह लेख साझा करें",
		"post.copyLink": "लिंक कॉपी करें",
		"post.copied": "कॉपी हो गया!",
		"post.author": "लेखक",
		"translate.show": "सामग्री का अनुवाद करें",
		"translate.hide": "मूल दिखाएँ",
		"translate.loading": "अनुवाद हो रहा है…",
		"translate.error": "इस सामग्री का अनुवाद नहीं हो सका।",
		"content.untitled": "बिना शीर्षक का लेख",
		"content.general": "सामान्य",
		"footer.rights": "सर्वाधिकार सुरक्षित।",
		"footer.description": "तकनीक, डिज़ाइन और नवाचार पर अंतर्दृष्टि और कहानियाँ साझा करना।",
		"search.title": "लेख खोजें",
		"search.button": "खोजें",
		"search.placeholder": "लेख खोजें…",
		"cookie.necessary": "केवल आवश्यक",
		"cookie.settings": "सेटिंग्स",
		"cookie.accept": "स्वीकार करें",
		"cookie.close": "बंद करें",
		"notFound.title": "पृष्ठ नहीं मिला",
		"notFound.home": "होम पर वापस",
		"notFound.blog": "लेख देखें",
	},
};

export function t(locale: Locale | string | undefined, key: UiKey): string {
	const code = (locale && dictionaries[locale as Locale] ? locale : DEFAULT_LOCALE) as Locale;
	return dictionaries[code][key] ?? dictionaries[DEFAULT_LOCALE][key] ?? key;
}

export type { UiKey };
