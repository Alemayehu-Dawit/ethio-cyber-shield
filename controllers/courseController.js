const pool = require('../config/db');
const { getTranslations } = require('../utils/i18n');

const FALLBACK_TRANSLATIONS = {
  en: {
    brand: 'Ethio Cyber Shield',
    navHome: 'Home',
    navCourses: 'Learning Hub',
    navUrlScan: 'URL Scan',
    navSmsCheck: 'SMS Check',
    navReports: 'Scam Reports',
    navLogin: 'Login',
    navRegister: 'Sign Up',
    navDashboard: 'Dashboard',
    navLogout: 'Logout',
    backToCourses: 'Back to Courses',
    courseDetails: 'Course Details',
    latestQuizScore: 'Latest Quiz Score:',
    retakeQuiz: 'Retake Quiz',
    quizzesTitle: 'Course Quizzes',
    noQuizzes: 'No quizzes available for this course yet.',
    startQuiz: 'Start Quiz',
    nextQuestion: 'Next Question',
    prevQuestion: 'Previous',
    correctMsg: 'Correct! Well done.',
    wrongMsg: 'Not quite right. Check the explanation below.',
    submitQuiz: 'Finish & Submit Quiz',
    getCertificate: 'Get Certificate'
  },
  am: {
    brand: 'ኢትዮ ሳይበር ሺልድ',
    navHome: 'መነሻ',
    navCourses: 'ትምህርቶች',
    navUrlScan: 'ሊንክ ፍተሻ',
    navSmsCheck: 'ኤስኤምኤስ ፍተሻ',
    navReports: 'የማጭበርበር ሪፖርት',
    navLogin: 'ግባ',
    navRegister: 'ተመዝገብ',
    navDashboard: 'ዳሽቦርድ',
    navLogout: 'ውጣ',
    backToCourses: 'ወደ ትምህርቶች ተመለስ',
    courseDetails: 'የትምህርት ዝርዝር',
    latestQuizScore: 'የቅርብ ጊዜ የጥያቄ ውጤት:',
    retakeQuiz: 'ጥያቄውን እንደገና ስራ',
    quizzesTitle: 'የትምህርት ጥያቄዎች',
    noQuizzes: 'ለዚህ ትምህርት እስካሁን ጥያቄዎች አልተዘጋጁም።',
    startQuiz: 'ጥያቄ ጀምር',
    nextQuestion: 'ቀጣይ ጥያቄ',
    prevQuestion: 'ቀዳሚ',
    correctMsg: 'ትክክል ነው! በጣም ጥሩ።',
    wrongMsg: 'ትክክል አይደለም። ማብራሪያውን ይመልከቱ።',
    submitQuiz: 'ጨርስ እና አስገባ',
    getCertificate: 'ሰርተፊኬት ውሰድ'
  },
  om: {
    brand: 'Ityoo Saayiber Shiildi',
    navHome: 'Mana',
    navCourses: 'Koorsiiwwan',
    navUrlScan: 'Qorannoo Liinkii',
    navSmsCheck: 'Qorannoo SMS',
    navReports: 'Gabaasa Gowwoomsaa',
    navLogin: 'Seeni',
    navRegister: 'Galmaa’i',
    navDashboard: 'Daashboordii',
    navLogout: 'Ba’i',
    backToCourses: 'Gara Koorsiiwwaniitti Deebi’i',
    courseDetails: 'Bal’ina Koorsii',
    latestQuizScore: 'Bu’aa Qormaata Dhihoo:',
    retakeQuiz: 'Qormaata Irra Deebi’i',
    quizzesTitle: 'Qormaata Koorsii',
    noQuizzes: 'Koorsii kanaaf qormaanni hin qophoofne.',
    startQuiz: 'Qormaata Jalqabi',
    nextQuestion: 'Gaaffii Itti Aanu',
    prevQuestion: 'Duraa',
    correctMsg: 'Sirrii dha! Baay’ee gaarii.',
    wrongMsg: 'Sirrii miti. Ibsa armaan gadii ilaalaa.',
    submitQuiz: 'Xumuri fi Galchi',
    getCertificate: 'Waraqaa Ragaa Fudhadhu'
  }
};

const TEN_QUESTION_BANK = {
  en: [
    {
      questionText: 'An SMS claims your Telebirr account is suspended and asks you to click a link and enter your PIN. What should you do?',
      options: [
        { key: 'A', label: 'Never click the link or share your PIN; verify via official channels' },
        { key: 'B', label: 'Enter your PIN quickly so your account is not blocked' },
        { key: 'C', label: 'Forward your SMS OTP code to the sender' }
      ],
      correctOption: 'A',
      explanation: 'Official providers never ask for your PIN or OTP via suspicious links.'
    },
    {
      questionText: 'Which address is safer when checking CBE Birr or bank services?',
      options: [
        { key: 'A', label: 'A random shortened link sent in a group chat' },
        { key: 'B', label: 'Official verified domains or official USSD codes like *889#' },
        { key: 'C', label: 'A misspelled domain name like cbe-birr-login-verify.com' }
      ],
      correctOption: 'B',
      explanation: 'Always verify exact official domains and USSD shortcodes rather than lookalike links.'
    },
    {
      questionText: 'What is the strongest way to protect your email and social media accounts from takeover?',
      options: [
        { key: 'A', label: 'Use the same password everywhere' },
        { key: 'B', label: 'Turn on Two-Factor Authentication (2FA) and use a unique password' },
        { key: 'C', label: 'Share your recovery code with support callers' }
      ],
      correctOption: 'B',
      explanation: 'Unique passwords combined with 2FA block most account takeover attempts.'
    },
    {
      questionText: 'Someone calls claiming to be from bank support and asks for the 6-digit code just sent to your phone. Why is this a scam?',
      options: [
        { key: 'A', label: 'That code can authorize logins or transactions on your account' },
        { key: 'B', label: 'Support staff cannot see your phone number' },
        { key: 'C', label: '6-digit codes expire only after 30 days' }
      ],
      correctOption: 'A',
      explanation: 'One-time verification codes protect sensitive actions—never read them to callers.'
    },
    {
      questionText: 'What is typosquatting in phishing URLs?',
      options: [
        { key: 'A', label: 'Using a strong Wi-Fi router password' },
        { key: 'B', label: 'Registering lookalike or misspelled domains to trick users' },
        { key: 'C', label: 'Backing up files to an external drive' }
      ],
      correctOption: 'B',
      explanation: 'Attackers register domains with subtle typos or extra words to imitate trusted brands.'
    },
    {
      questionText: 'A stranger on Telegram offers an instant high-profit investment or fake prize claim after a small deposit. What is this usually?',
      options: [
        { key: 'A', label: 'Advance-fee / investment scam' },
        { key: 'B', label: 'Standard software update' },
        { key: 'C', label: 'Encrypted DNS lookup' }
      ],
      correctOption: 'A',
      explanation: 'Unverified promises of quick returns or prizes requiring upfront payment/fees are classic scams.'
    },
    {
      questionText: 'Why should you keep your phone operating system and apps updated?',
      options: [
        { key: 'A', label: 'Updates patch known security flaws exploited by malware' },
        { key: 'B', label: 'Updates disable mobile data permanently' },
        { key: 'C', label: 'Updates remove the need for screen locks' }
      ],
      correctOption: 'A',
      explanation: 'Security updates close vulnerabilities that attackers actively target.'
    },
    {
      questionText: 'When using public or shared Wi-Fi, which action is safest for sensitive accounts?',
      options: [
        { key: 'A', label: 'Avoid sensitive financial logins or use HTTPS / trusted VPN' },
        { key: 'B', label: 'Accept any unknown security certificate prompt' },
        { key: 'C', label: 'Turn off all account notifications' }
      ],
      correctOption: 'A',
      explanation: 'Public networks can be monitored or spoofed; limit sensitive actions or protect traffic.'
    },
    {
      questionText: 'What is a red flag in an urgent message claiming a relative or colleague needs money immediately?',
      options: [
        { key: 'A', label: 'Artificial urgency paired with a new account or unusual payment request' },
        { key: 'B', label: 'Calling the person directly on a known number first' },
        { key: 'C', label: 'Checking past messages calmly' }
      ],
      correctOption: 'A',
      explanation: 'Scammers create panic and urgency so you pay before verifying via a trusted channel.'
    },
    {
      questionText: 'If you suspect you shared your PIN, password, or clicked a malicious link, what should you do first?',
      options: [
        { key: 'A', label: 'Change passwords/PINs immediately, revoke active sessions, and contact official support' },
        { key: 'B', label: 'Wait a week to see if anything happens' },
        { key: 'C', label: 'Reply to the scammer asking them to undo it' }
      ],
      correctOption: 'A',
      explanation: 'Acting quickly to rotate credentials, end sessions, and alert official support limits damage.'
    }
  ],
  am: [
    {
      questionText: 'የቴሌብር አካውንትዎ እንደታገደ የሚገልጽ ኤስኤምኤስ ደርሶ ሊንክ በመጫን ፒን እንዲያስገቡ ቢጠየቁ ምን ማድረግ አለብዎት?',
      options: [
        { key: 'A', label: 'ሊንኩን አይጫኑ ወይም ፒን አይስጡ፤ በይፋዊ መንገድ ያረጋግጡ' },
        { key: 'B', label: 'አካውንት እንዳይዘጋ በፍጥነት ፒን ያስገቡ' },
        { key: 'C', label: 'የኤስኤምኤስ ኦቲፒ ኮድ ለላኪው ይላኩ' }
      ],
      correctOption: 'A',
      explanation: 'ህጋዊ አገልግሎት ሰጪዎች በሊንክ ፒን ወይም ኦቲፒ አይጠይቁም።'
    },
    {
      questionText: 'የሲቢኢ ብር ወይም የባንክ አገልግሎትን ለማረጋገጥ የትኛው አስተማማኝ ነው?',
      options: [
        { key: 'A', label: 'በግሩፕ ቻት የተላከ አጠር ያለ ያልታወቀ ሊንክ' },
        { key: 'B', label: 'ይፋዊ ድረ-ገጽ ወይም እንደ *889# ያሉ ይፋዊ አጭር ኮዶች' },
        { key: 'C', label: 'የተሳሳተ ፊደል ያለው አስመሳይ ድረ-ገጽ' }
      ],
      correctOption: 'B',
      explanation: 'ሁልጊዜ ይፋዊ ድረ-ገጾችን እና አጭር ኮዶችን ብቻ ይጠቀሙ።'
    },
    {
      questionText: 'ኢሜይል እና ማህበራዊ ሚዲያ አካውንትን ከስርቆት ለመጠበቅ ምርጡ መንገድ ምንድን ነው?',
      options: [
        { key: 'A', label: 'በሁሉም ቦታ ተመሳሳይ የይለፍ ቃል መጠቀም' },
        { key: 'B', label: 'ሁለት ደረጃ ማረጋገጫ (2FA) ማብራት እና የተለየ የይለፍ ቃል መጠቀም' },
        { key: 'C', label: 'የመልሶ ማግኛ ኮድ ለደዋይ መስጠት' }
      ],
      correctOption: 'B',
      explanation: 'ልዩ የይለፍ ቃል እና 2FA አካውንትን በከፍተኛ ደረጃ ይከላከላሉ።'
    },
    {
      questionText: 'ከባንክ ድጋፍ ነኝ የሚል ሰው ደውሎ ወደ ስልክዎ የተላከውን 6 አሃዝ ኮድ ቢጠይቅ ለምን አጭበርባሪነት ነው?',
      options: [
        { key: 'A', label: 'ያ ኮድ ወደ አካውንትዎ ለመግባት ወይም ግብይት ለመፈጸም ሊያገለግል ስለሚችል' },
        { key: 'B', label: 'የድጋፍ ሰራተኞች ስልክ ቁጥር ማየት ስለማይችሉ' },
        { key: 'C', label: 'ኮዱ የሚያበቃው ከ30 ቀን በኋላ ብቻ ስለሆነ' }
      ],
      correctOption: 'A',
      explanation: 'የአንድ ጊዜ ማረጋገጫ ኮዶች (OTP) የግል ናቸው—ለማንም አያካፍሉ።'
    },
    {
      questionText: 'በአስመሳይ ሊንኮች ውስጥ "ታይፖስኳቲንግ" (Typosquatting) ምንድን ነው?',
      options: [
        { key: 'A', label: 'ጠንካራ የዋይፋይ የይለፍ ቃል መጠቀም' },
        { key: 'B', label: 'ሰዎችን ለማታለል በፊደል መዛባት ወይም ተመሳሳይ ፊደል የተመዘገበ ድረ-ገጽ' },
        { key: 'C', label: 'ፋይሎችን በፍላሽ ማስቀመጥ' }
      ],
      correctOption: 'B',
      explanation: 'አጭበርባሪዎች ታዋቂ ድረ-ገጾችን የሚመስሉ የተሳሳቱ አድራሻዎችን ይጠቀማሉ።'
    },
    {
      questionText: 'በቴሌግራም የማያውቁት ሰው ትንሽ ገንዘብ ካስገቡ ከፍተኛ ትርፍ ወይም ሽልማት እንደሚያገኙ ቢነግርዎ ምን ዓይነት ማጭበርበር ነው?',
      options: [
        { key: 'A', label: 'የቅድመ ክፍያ / የውሸት ኢንቨስትመንት ማጭበርበር' },
        { key: 'B', label: 'መደበኛ የሶፍትዌር ማሻሻያ' },
        { key: 'C', label: 'የደህንነት ማረጋገጫ' }
      ],
      correctOption: 'A',
      explanation: 'ቅድመ ክፍያ ወይም ገንዘብ የሚጠይቁ ፈጣን ትርፍ/ሽልማት ቃሎች ማጭበርበር ናቸው።'
    },
    {
      questionText: 'የስልክ ሲስተም እና አፕሊኬሽኖችን ወቅታዊ (Update) ማድረግ ለምን ያስፈልጋል?',
      options: [
        { key: 'A', label: 'የደህንነት ክፍተቶችን በመዝጋት ጥቃትን ለመከላከል' },
        { key: 'B', label: 'ኢንተርኔትን ለማጥፋት' },
        { key: 'C', label: 'ስክሪን ሎክን ለማስወገድ' }
      ],
      correctOption: 'A',
      explanation: 'አዳዲስ ማሻሻሻያዎች አጥቂዎች የሚጠቀሙባቸውን የደህንነት ጉድለቶች ይዘጋሉ።'
    },
    {
      questionText: 'በህዝብ ወይም በጋራ ዋይፋይ (Public Wi-Fi) ሲጠቀሙ የትኛው የተሻለ ጥንቃቄ ነው?',
      options: [
        { key: 'A', label: 'አስፈላጊ የፋይናንስ መግቢያዎችን መጠንቀቅ ወይም ደህንነቱ የተጠበቀ ግንኙነት መጠቀም' },
        { key: 'B', label: 'የሚመጡ የደህንነት ማስጠንቀቂያዎችን ሳያነቡ መቀበል' },
        { key: 'C', label: 'ሁሉንም ማሳወቂያዎች ማጥፋት' }
      ],
      correctOption: 'A',
      explanation: 'የህዝብ ዋይፋይ በቀላሉ ሊጠለፍ ስለሚችል ጥንቃቄ ያስፈልጋል።'
    },
    {
      questionText: 'ዘመድ ወይም ባልደረባ በአስቸኳይ ገንዘብ እንደሚፈልግ የሚገልጽ መልዕክት ዋና የማስጠንቀቂያ ምልክት ምንድን ነው?',
      options: [
        { key: 'A', label: 'አስቸኳይ ጫና በመፍጠር ወደ አዲስ አካውንት ገንዘብ እንዲልኩ መጠየቅ' },
        { key: 'B', label: 'በምናውቀው ስልክ ቁጥር በቀጥታ ደውሎ ማረጋገጥ' },
        { key: 'C', label: 'በተረጋጋ ሁኔታ መልዕክቱን መመርመር' }
      ],
      correctOption: 'A',
      explanation: 'አጭበርባሪዎች ሳያረጋግጡ እንዲልኩ ድንገተኛ ችግር እና ፍጥነት ይፈጥራሉ።'
    },
    {
      questionText: 'ፒን ወይም የይለፍ ቃል ከሰጡ ወይም አደገኛ ሊንክ ከነኩ በመጀመሪያ ምን ማድረግ አለብዎት?',
      options: [
        { key: 'A', label: 'የይለፍ ቃል/ፒን ወዲያውኑ መቀየር፣ ክፍለ ጊዜዎችን ማቋረጥ እና ይፋዊ ድጋፍን ማሳወቅ' },
        { key: 'B', label: 'ለሳምንት ምንም ሳያደርጉ መጠበቅ' },
        { key: 'C', label: 'ለላኪው መልሶ መላላክ' }
      ],
      correctOption: 'A',
      explanation: 'ፈጣን እርምጃ መውሰድ የአካውንት ስርቆት እና የገንዘብ ጉዳትን ይቀንሳል።'
    }
  ],
  om: [
    {
      questionText: 'Ergaan SMS herrega Telebirrii keessanii akka cufame ibsee liinkii tuquun PIN akka galchitan gaafatu yoo isiniif dhufe maal gochuu qabdu?',
      options: [
        { key: 'A', label: 'Liinkii hin tuqinaa, PIN hin kenninaa; karaa seera qabeessaan mirkaneeffadhaa' },
        { key: 'B', label: 'Akka hin cufamneef dafanii PIN galchaa' },
        { key: 'C', label: 'Koodii OTP SMS ergaa sanaaf ergaa' }
      ],
      correctOption: 'A',
      explanation: 'Dhaabbileen seera qabeeyyiin karaa liinkii PIN yookaan OTP hin gaafatan.'
    },
    {
      questionText: 'Tajaajila CBE Birrii yookaan baankii mirkaneeffachuuf kamtu caalaatti nageenya qaba?',
      options: [
        { key: 'A', label: 'Liinkii gabaabsaa garee keessatti ergame' },
        { key: 'B', label: 'Weebsaayitii seera qabeessa yookaan koodii gabaabaa akka *889#' },
        { key: 'C', label: 'Maqaa weebsaayitii qubee dogoggoraa qabu' }
      ],
      correctOption: 'B',
      explanation: 'Yeroo hunda weebsaayitii fi koodii gabaabaa seera qabeessa qofa fayyadamaa.'
    },
    {
      questionText: 'Herrega imeelii fi miidiyaa hawaasaa hattoota irraa eeguuf malli cimaan maali dha?',
      options: [
        { key: 'A', label: 'Jecha icciitii tokko bakka hundatti fayyadamuu' },
        { key: 'B', label: 'Mirkaneeffannaa Sadarkaa Lamaa (2FA) babsiisuu fi jecha icciitii addaa fayyadamuu' },
        { key: 'C', label: 'Koodii deebisaa nama bilbileef kennuu' }
      ],
      correctOption: 'B',
      explanation: 'Jecha icciitii addaa fi 2FA herrega keessan eeguuf baay’ee gargaaru.'
    },
    {
      questionText: 'Namni deeggarsa baankii ti jedhee bilbiluun koodii dijiitii 6 bilbila keessanitti ergame yoo gaafate maaliif gowwoomsaa dha?',
      options: [
        { key: 'A', label: 'Koodiin sun herrega keessan seenuuf yookaan kaffaltii raawwachuuf waan ooluuf' },
        { key: 'B', label: 'Hojettoonni deeggarsaa lakkoofsa bilbila keessanii arguu waan hin dandeenyeef' },
        { key: 'C', label: 'Koodiin guyyaa 30 booda qofa waan dhumuuf' }
      ],
      correctOption: 'A',
      explanation: 'Koodiin yeroo tokkoo icciitii dha—nama kamiifuu hin kenninaa.'
    },
    {
      questionText: 'Liinkiiwwan gowwoomsaa keessatti "Typosquatting" jechuun maali dha?',
      options: [
        { key: 'A', label: 'Jecha icciitii Wi-Fi cimaa fayyadamuu' },
        { key: 'B', label: 'Namoota gowwoomsuuf maqaa weebsaayitii qubee dogoggoraa qabu qopheessuu' },
        { key: 'C', label: 'Faayiloota flash irratti kuusuu' }
      ],
      correctOption: 'B',
      explanation: 'Gowwoomsitoonni maqaa weebsaayitii beekamaa fakkaatu garuu qubee jijjiirame fayyadamu.'
    },
    {
      questionText: 'Namni Telegram irratti maallaqa xiqqaa yoo galchitan bu’aa guddaa yookaan badhaasa argattu jedhu maal fakkaata?',
      options: [
        { key: 'A', label: 'Gowwoomsaa kaffaltii duraa / invastimantii sobaa' },
        { key: 'B', label: 'Haaromsa appilikeeshinii idilee' },
        { key: 'C', label: 'Eegumsa intarneetii idilee' }
      ],
      correctOption: 'A',
      explanation: 'Kaffaltii dursaa gaafachuun bu’aa yookaan badhaasa hatattamaa waadaa galuun gowwoomsaa dha.'
    },
    {
      questionText: 'Sirna bilbilaa fi appilikeeshinoota yeroo yerootti haaromsuun (Update) maaliif barbaachisa?',
      options: [
        { key: 'A', label: 'Hanqina nageenyaa hattoonni itti fayyadaman cufuuf' },
        { key: 'B', label: 'Intarneetii cufuuf' },
        { key: 'C', label: 'Screen lock balleessuuf' }
      ],
      correctOption: 'A',
      explanation: 'Haaromsi nageenyaa balaa saayiberii hir’isuuf ni gargaara.'
    },
    {
      questionText: 'Yeroo Wi-Fi uummataa (Public Wi-Fi) fayyadamtan tarkaanfiin nageenyaa kamtu gaarii dha?',
      options: [
        { key: 'A', label: 'Herrega baankii/maallaqaa of eeggannoon ilaaluu fi qunnamtii nageenyaa eeguu' },
        { key: 'B', label: 'Akeekkachiisa nageenyaa dhufu hunda fudhachuu' },
        { key: 'C', label: 'Beeksisa hundaa dhaamsuu' }
      ],
      correctOption: 'A',
      explanation: 'Wi-Fi uummataa irratti odeeffannoon hordofamuu waan danda’uuf of eeggannoon barbaachisa.'
    },
    {
      questionText: 'Ergaan fira yookaan michuu maallaqa ariifachiisaa barbaada jedhu keessatti mallattoon akeekkachiisaa maali dha?',
      options: [
        { key: 'A', label: 'Ariifannaa uumuun gara herrega haaraatti akka ergitan gaafachuu' },
        { key: 'B', label: 'Lakkoofsa bilbila beekamaa irratti bilbilanii mirkaneeffachuu' },
        { key: 'C', label: 'Tasgabbiin ergaa sana xiinxaluu' }
      ],
      correctOption: 'A',
      explanation: 'Gowwoomsitoonni osoo hin mirkaneeffatin akka ergitan ariifannaa uumu.'
    },
    {
      questionText: 'PIN yookaan jecha icciitii yoo kennitan yookaan liinkii hamaa yoo tuqxan dursa maal gochuu qabdu?',
      options: [
        { key: 'A', label: 'Dafanii jecha icciitii/PIN jijjiiruu, session cufuu fi deeggarsa seera qabeessa beeksisuu' },
        { key: 'B', label: 'Torban tokko eeguu' },
        { key: 'C', label: 'Nama ergaa ergeef deebisuu' }
      ],
      correctOption: 'A',
      explanation: 'Battalatti tarkaanfii fudhachuun miidhaa herrega keessanii hir’isa.'
    }
  ]
};

function resolveLangAndT(req, res) {
  const allowed = ['en', 'am', 'om'];
  let lang = 'en';

  if (req.query && typeof req.query.lang === 'string') {
    const qLang = req.query.lang.trim().toLowerCase();
    if (allowed.includes(qLang)) {
      lang = qLang;
      if (req.session) req.session.lang = lang;
    }
  } else if (req.session && allowed.includes(String(req.session.lang || '').toLowerCase())) {
    lang = String(req.session.lang).toLowerCase();
  } else if (res.locals && allowed.includes(String(res.locals.lang || '').toLowerCase())) {
    lang = String(res.locals.lang).toLowerCase();
  }

  let baseT = {};
  try {
    baseT = typeof getTranslations === 'function' ? getTranslations(lang) : {};
  } catch (_) {
    baseT = {};
  }

  const t = {
    ...(FALLBACK_TRANSLATIONS[lang] || FALLBACK_TRANSLATIONS.en),
    ...(baseT && typeof baseT === 'object' ? baseT : {}),
    ...(res.locals && res.locals.t && typeof res.locals.t === 'object' ? res.locals.t : {})
  };

  res.locals.lang = lang;
  res.locals.t = t;
  return { lang, t };
}

function buildTenQuestionsForCourse(lang, courseIdOrQuizId = 1) {
  const baseBank = TEN_QUESTION_BANK[lang] || TEN_QUESTION_BANK.en;
  const seedOffset = Math.max(0, Number(courseIdOrQuizId) - 1) % baseBank.length;

  const rotated = [
    ...baseBank.slice(seedOffset),
    ...baseBank.slice(0, seedOffset)
  ];

  return rotated.slice(0, 10).map((q, idx) => ({
    id: Number(courseIdOrQuizId) * 100 + (idx + 1),
    questionText: q.questionText,
    normalizedOptions: q.options,
    correctOption: q.correctOption,
    explanation: q.explanation
  }));
}

function normalizeOptions(rawOptions, row) {
  if (Array.isArray(rawOptions)) {
    return rawOptions.map((item, idx) => ({
      key:
        typeof item === 'object' && item !== null
          ? item.key || item.id || String.fromCharCode(65 + idx)
          : String.fromCharCode(65 + idx),
      label:
        typeof item === 'object' && item !== null
          ? item.label || item.text || ''
          : String(item)
    }));
  }

  if (typeof rawOptions === 'string' && rawOptions.trim().length > 0) {
    try {
      const parsed = JSON.parse(rawOptions);
      if (Array.isArray(parsed)) {
        return normalizeOptions(parsed, row);
      }
      if (parsed && typeof parsed === 'object') {
        return Object.entries(parsed).map(([key, label]) => ({
          key,
          label: String(label ?? '')
        }));
      }
    } catch (_) {
      // Fall through to flat column check
    }
  }

  const candidates = [
    { key: 'A', label: row.option_a ?? row.optionA ?? row.choice_a },
    { key: 'B', label: row.option_b ?? row.optionB ?? row.choice_b },
    { key: 'C', label: row.option_c ?? row.optionC ?? row.choice_c },
    { key: 'D', label: row.option_d ?? row.optionD ?? row.choice_d }
  ];

  return candidates.filter(
    (opt) => opt.label !== undefined && opt.label !== null && String(opt.label).trim() !== ''
  );
}

function deduplicateCourses(rows) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  return rows.filter((course) => {
    const key = String(course.title || course.id || '')
      .trim()
      .toLowerCase();
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function listCourses(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    let rows = [];
    try {
      const [dbRows] = await pool.query('SELECT * FROM courses ORDER BY id ASC');
      rows = Array.isArray(dbRows) ? dbRows : [];
    } catch (dbErr) {
      console.warn('listCourses query warning:', dbErr.message);
    }
    const courses = deduplicateCourses(rows);
    return res.render('courses', {
      title: t.navCourses || 'Courses',
      lang,
      t,
      courses
    });
  } catch (err) {
    console.error('listCourses error:', err);
    return next(err);
  }
}

async function getCourseDetail(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    const courseId = Number(req.params.id || req.params.courseId);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Course',
        statusCode: 400,
        message: 'Invalid course ID.',
        lang,
        t
      });
    }

    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!rows.length) {
      return res.status(404).render('error', {
        title: 'Course Not Found',
        statusCode: 404,
        message: 'The requested course could not be found.',
        lang,
        t
      });
    }

    let quizzes = [];
    try {
      const [quizRows] = await pool.query(
        'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC',
        [courseId]
      );
      quizzes = Array.isArray(quizRows) ? quizRows : [];
    } catch (quizErr) {
      console.warn('getCourseDetail quizzes query skipped/failed:', quizErr.message);
    }

    if (!quizzes.length) {
      quizzes = [{
        id: courseId,
        course_id: courseId,
        title: `${rows[0].title || 'Course'} Quiz (10 Questions)`,
        description: '10-question security check'
      }];
    }

    let quizResult = null;
    try {
      const userId = req.session && req.session.user && req.session.user.id;
      if (userId && quizzes.length > 0) {
        const quizIds = quizzes.map((q) => q.id);
        const placeholders = quizIds.map(() => '?').join(', ');
        const [resultRows] = await pool.query(
          `SELECT * FROM quiz_results WHERE user_id = ? AND quiz_id IN (${placeholders}) ORDER BY id DESC LIMIT 1`,
          [userId, ...quizIds]
        );
        if (resultRows && resultRows.length > 0) {
          quizResult = resultRows[0];
        }
      }
    } catch (resultErr) {
      console.warn('getCourseDetail quizResult lookup skipped/failed:', resultErr.message);
    }

    const course = rows[0];
    return res.render('course-detail', {
      title: course.title || t.courseDetails || 'Course Details',
      lang,
      t,
      course,
      quizzes,
      quizResult
    });
  } catch (err) {
    console.error('getCourseDetail error:', err);
    return next(err);
  }
}

async function getQuiz(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    const paramId = Number(req.params.quizId || req.params.id);
    if (!Number.isInteger(paramId) || paramId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Quiz',
        statusCode: 400,
        message: 'Invalid quiz ID.',
        lang,
        t
      });
    }

    let quizzes = [];
    try {
      const [byCourse] = await pool.query(
        'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC LIMIT 1',
        [paramId]
      );
      if (Array.isArray(byCourse) && byCourse.length > 0) {
        quizzes = byCourse;
      } else {
        const [byId] = await pool.query('SELECT * FROM quizzes WHERE id = ? LIMIT 1', [paramId]);
        quizzes = Array.isArray(byId) ? byId : [];
      }
    } catch (quizErr) {
      console.warn('getQuiz quizzes lookup warning:', quizErr.message);
    }

    const quiz = quizzes[0] || {
      id: paramId,
      course_id: paramId,
      title: `Quiz #${paramId}`,
      description: '10 Questions'
    };

    const candidateQuizIds = Array.from(
      new Set([quiz.id, quiz.course_id, paramId].filter((n) => Number.isInteger(Number(n)) && Number(n) > 0))
    );

    let rawQuestions = [];
    for (const qid of candidateQuizIds) {
      try {
        const [qRows] = await pool.query(
          'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
          [qid]
        );
        if (Array.isArray(qRows) && qRows.length > 0) {
          rawQuestions = qRows;
          break;
        }
      } catch (_) {
        try {
          const [qRowsByCourse] = await pool.query(
            'SELECT * FROM quiz_questions WHERE course_id = ? ORDER BY id ASC',
            [qid]
          );
          if (Array.isArray(qRowsByCourse) && qRowsByCourse.length > 0) {
            rawQuestions = qRowsByCourse;
            break;
          }
        } catch (innerErr) {
          console.warn('getQuiz questions query warning:', innerErr.message);
        }
      }
    }

    let questions = [];
    if (rawQuestions.length >= 10) {
      questions = rawQuestions.slice(0, 10).map((row, idx) => ({
        id: row.id ?? idx + 1,
        questionText: row.question_text || row.question || row.prompt || row.title || '',
        normalizedOptions: normalizeOptions(row.options ?? row.options_json ?? row.choices ?? null, row),
        correctOption: String(row.correct_option ?? row.correct_answer ?? row.answer ?? 'A').trim(),
        explanation: row.explanation || ''
      }));
    } else {
      questions = buildTenQuestionsForCourse(lang, quiz.course_id || paramId);
    }

    const csrfToken =
      typeof req.csrfToken === 'function'
        ? req.csrfToken()
        : (res.locals && res.locals.csrfToken) || '';

    return res.render('quiz', {
      title: quiz.title || 'Quiz',
      lang,
      t,
      quiz,
      questions,
      csrfToken,
      submittedResult: null
    });
  } catch (err) {
    console.error('getQuiz error:', err);
    return next(err);
  }
}

async function submitQuiz(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    const rawId = Number(req.params.quizId || req.params.id || req.body.quiz_id || 1);
    const quizId = Number.isInteger(rawId) && rawId > 0 ? rawId : 1;

    let quizzes = [];
    try {
      const [byCourse] = await pool.query(
        'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC LIMIT 1',
        [quizId]
      );
      if (Array.isArray(byCourse) && byCourse.length > 0) {
        quizzes = byCourse;
      } else {
        const [byId] = await pool.query('SELECT * FROM quizzes WHERE id = ? LIMIT 1', [quizId]);
        quizzes = Array.isArray(byId) ? byId : [];
      }
    } catch (_) {
      // Fallback below
    }

    const quiz = quizzes[0] || {
      id: quizId,
      course_id: quizId,
      title: `Quiz #${quizId}`,
      description: '10 Questions'
    };

    let questions = [];
    try {
      const [qRows] = await pool.query(
        'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
        [quizId]
      );
      if (Array.isArray(qRows) && qRows.length >= 10) {
        questions = qRows.slice(0, 10).map((row, idx) => ({
          id: row.id ?? idx + 1,
          questionText: row.question_text || row.question || row.prompt || row.title || '',
          normalizedOptions: normalizeOptions(row.options ?? row.options_json ?? row.choices ?? null, row),
          correctOption: String(row.correct_option ?? row.correct_answer ?? row.answer ?? 'A').trim(),
          explanation: row.explanation || ''
        }));
      }
    } catch (_) {
      // Fallback below
    }

    if (!questions.length) {
      questions = buildTenQuestionsForCourse(lang, quiz.course_id || quizId);
    }

    const submittedAnswers =
      req.body && typeof req.body.answers === 'object' && req.body.answers !== null
        ? req.body.answers
        : req.body || {};

    let correctCount = 0;
    for (const q of questions) {
      const userAnswer = submittedAnswers[`q_${q.id}`] ?? submittedAnswers[q.id];
      if (
        userAnswer !== undefined &&
        String(userAnswer).trim().toUpperCase() === String(q.correctOption).trim().toUpperCase()
      ) {
        correctCount += 1;
      }
    }

    const score = Math.round((correctCount / questions.length) * 100);
    const userId = req.session && req.session.user && req.session.user.id;

    if (userId) {
      try {
        await pool.query(
          'INSERT INTO quiz_results (user_id, quiz_id, score) VALUES (?, ?, ?)',
          [userId, quizId, score]
        );
      } catch (insertErr) {
        console.warn('submitQuiz result insert warning:', insertErr.message);
      }
    }

    const csrfToken =
      typeof req.csrfToken === 'function'
        ? req.csrfToken()
        : (res.locals && res.locals.csrfToken) || '';

    return res.render('quiz', {
      title: quiz.title || 'Quiz',
      lang,
      t,
      quiz,
      questions,
      csrfToken,
      submittedResult: {
        quizId,
        courseId: quiz.course_id || quizId,
        score,
        correctCount,
        totalQuestions: questions.length
      }
    });
  } catch (err) {
    console.error('submitQuiz error:', err);
    return next(err);
  }
}

module.exports = {
  listCourses,
  getCourseDetail,
  getQuiz,
  submitQuiz
};