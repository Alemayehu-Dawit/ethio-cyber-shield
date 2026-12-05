
const AUTO_Q_MAP = {
  am: {
    prefixQ: 'ጥያቄ: ',
    optA: 'አማራጭ ሀ',
    optB: 'አማራጭ ለ',
    optC: 'አማራጭ ሐ',
    optD: 'አማራጭ መ'
  },
  om: {
    prefixQ: 'Gaaffii: ',
    optA: 'Filannoo A',
    optB: 'Filannoo B',
    optC: 'Filannoo C',
    optD: 'Filannoo D'
  }
};

const COURSE_LOCALIZATIONS = {
  'Spotting Fake Telebirr & CBE Birr SMS Scams': {
    en: {
      title: 'Spotting Fake Telebirr & CBE Birr SMS Scams',
      category: 'Mobile Money Security',
      content_body: 'Scammers frequently send SMS or Telegram messages claiming you won a Telebirr lottery (ዕጣ) or warning that your CBE Birr account will be suspended within 24 hours. Official Ethio telecom (127) and Commercial Bank of Ethiopia (*889#) messages NEVER ask for your 4-digit or 6-digit PIN, NEVER ask you to read back an SMS OTP code, and NEVER instruct you to call a personal 09xxxxxxxx mobile number.'
    },
    am: {
      title: 'የውሸት የቴሌብር እና የሲቢኢ ብር SMS ማጭበርበሮችን መለየት',
      category: 'የሞባይል ገንዘብ ደህንነት',
      content_body: 'አጭበርባሪዎች የቴሌብር ዕጣ እንደደረሰዎት ወይም የሲቢኢ ብር መለያዎ በ24 ሰዓት ውስጥ እንደሚታገድ የሚገልጹ የSMS ወይም የቴሌግራም መልዕክቶችን ይልካሉ። ይፋዊ የኢትዮ ቴሌኮም (127) እና የኢትዮጵያ ንግድ ባንክ (*889#) መልዕክቶች የ4 ወይም የ6 አሃዝ ሚስጥር ቁጥር (PIN) በፍጹም አይጠይቁም፣ የSMS OTP ኮድ እንዲነግሩ አይጠይቁም፣ እንዲሁም ወደ 09xxxxxxxx የግል ስልክ ቁጥር እንዲደውሉ አያዙም።'
    },
    om: {
      title: 'Gowwomsaa SMS Telebirrii fi CBE Birrii Sobaa Adda Baasuu',
      category: 'Nageenya Maallaqa Mobayilaa',
      content_body: 'Gowwoomsitoonni carraa badhaasaa Telebirrii akka mo’attan yookaan herregni CBE Birrii keessanii sa’aatii 24 keessatti akka cufamu ibsuun ergaa SMS yookaan Telegraamii ergu. Ergaan Itoophiyaa Teeleekoomii (127) fi Baankii Daldala Itoophiyaa (*889#) PIN dijiitii 4 yookaan 6 gonkumaa hin gaafatu, koodii SMS OTP akka dubbiftan hin gaafatu, akkasumas lakkoobsa bilbila dhuunfaa 09xxxxxxxx akka bilbiltan hin ajaju.'
    }
  },
  'የሞባይል ባንኪንግ እና የቴሌብር ደህንነት መመሪያ (Amharic Guide)': {
    en: {
      title: 'Mobile Banking & Telebirr Security Guide',
      category: 'Digital Safety',
      content_body: 'Never share your Telebirr or bank PIN or SMS one-time verification code (OTP) with anyone. Ethio telecom or bank staff will never call asking for your password or PIN. Always check suspicious links in the Ethio Cyber Shield scanner before opening them.'
    },
    am: {
      title: 'የሞባይል ባንኪንግ እና የቴሌብር ደህንነት መመሪያ',
      category: 'የዲጂታል ደህንነት',
      content_body: 'የቴሌብር ወይም የባንክ ሚስጥር ቁጥርዎን (PIN) እና በSMS የሚላክ የማረጋገጫ ኮድ (OTP) ለማንም ሰው አያጋሩ። የኢትዮ ቴሌኮም ወይም የባንክ ሰራተኞች በስልክ ደውለው የይለፍ ቃልዎን አይጠይቁም። አጠራጣሪ ሊንኮችን ከመክፈትዎ በፊት በኢትዮ ሳይበር ሺልድ መፈተሻ ያረጋግጡ።'
    },
    om: {
      title: 'Qajeelfama Nageenya Baankii Mobayilaa fi Telebirrii',
      category: 'Nageenya Diijitaalaa',
      content_body: 'PIN Telebirrii yookaan baankii keessanii fi koodii mirkaneessa yeroo tokkoo SMS (OTP) nama tokkollee waliin hin qoodinaa. Hojjettoonni Itoophiyaa Teeleekoomii yookaan baankii bilbilanii jecha iccitii yookaan PIN keessan gonkumaa hin gaafatan. Geessituu shakkisiisaa banuu keessanii dura qorataa Ethio Cyber Shield irratti mirkaneessaa.'
    }
  }
};

const QUESTION_LOCALIZATIONS = {
  'An SMS claims you won 50,000 Birr on Telebirr and asks for your PIN to release the prize. What should you do?': {
    am: {
      question_text: 'አንድ SMS በቴሌብር 50,000 ብር ማሸነፍዎን ገልጾ ሽልማቱን ለመልቀቅ ፒንዎን ቢጠይቅ ምን ማድረግ አለብዎት?',
      option_a: 'ቅናሹ ከማለፉ በፊት በፍጥነት ፒንዎን በመልዕክት ይላኩ',
      option_b: 'መልዕክቱን ይሰርዙ እና ፒን ወይም OTP ለማንም አያጋሩ',
      option_c: 'በSMS ውስጥ የተጠቀሰውን የ10 አሃዝ የግል ስልክ ቁጥር ይደውሉ'
    },
    om: {
      question_text: 'Ergaan SMS tokko Telebirriin qarshii 50,000 akka mo’attan ibsee badhaasicha baasuuf PIN keessan yoo gaafate maal gochuu qabdu?',
      option_a: 'Carraan osoo hin darbin dafanii PIN keessan ergaa deebiin ergaa',
      option_b: 'Ergaa sana haqaa, PIN yookaan OTP nama tokkollee waliin hin qoodinaa',
      option_c: 'Lakkoobsa bilbila dhuunfaa dijiitii 10 SMS keessatti barreeffame bilbilaa'
    }
  },
  'Which official USSD code is used for Commercial Bank of Ethiopia mobile banking?': {
    am: {
      question_text: 'የኢትዮጵያ ንግድ ባንክ የሞባይል ባንኪንግ ይፋዊ የUSSD ኮድ የቱ ነው?',
      option_a: '*889#',
      option_b: '*999#',
      option_c: '*111#'
    },
    om: {
      question_text: 'Koodiin USSD seera-qabeessa baankii mobayilaa Baankii Daldala Itoophiyaa kamidha?',
      option_a: '*889#',
      option_b: '*999#',
      option_c: '*111#'
    }
  },
  'Someone calls claiming to be from your bank and asks for the 6-digit OTP code sent to your phone. What is this?': {
    am: {
      question_text: 'አንድ ሰው ከባንክዎ እንደደወለ በመግለጽ ወደ ስልክዎ የተላከውን የ6 አሃዝ OTP ኮድ ቢጠይቅ ይህ ምንድን ነው?',
      option_a: 'መደበኛ የመለያ ማረጋገጫ ፍተሻ',
      option_b: 'ማህበራዊ ምህንድስና / የOTP መለያ ስርቆት ማጭበርበር',
      option_c: 'የኔትወርክ ፍጥነት ሙከራ'
    },
    om: {
      question_text: 'Namni tokko baankii keessan irraa akkatti bilbile fakkeessee koodii OTP dijiitii 6 bilbila keessanitti ergame yoo gaafate kun maali dha?',
      option_a: 'Qorannoo mirkaneessa herregaa idilee',
      option_b: 'Gowwomsaa haxxummaa / herrega koodii OTP dhaan fudhachuu',
      option_c: 'Yaalii saffisa neetworkii'
    }
  },
  'Which domain is the official website for Ethio telecom?': {
    am: {
      question_text: 'የኢትዮ ቴሌኮም ይፋዊ ድረ-ገጽ አድራሻ የቱ ነው?',
      option_a: 'ethiotelecom.et',
      option_b: 'telebirr-bonus-claim.xyz',
      option_c: 'ethlotelecom-support.com'
    },
    om: {
      question_text: 'Weebsaayitii ofiishalaa Itoophiyaa Teeleekoomii kamidha?',
      option_a: 'ethiotelecom.et',
      option_b: 'telebirr-bonus-claim.xyz',
      option_c: 'ethlotelecom-support.com'
    }
  },
  'A Telegram message offers guaranteed 40% daily profit on a crypto/investment link. What is the safest response?': {
    am: {
      question_text: 'የቴሌግራም መልዕክት በክሪፕቶ ወይም በኢንቨስትመንት ሊንክ በቀን የተረጋገጠ 40% ትርፍ ቢያቀርብ በጣም ደህንነቱ የተጠበቀ ምላሽ የቱ ነው?',
      option_a: 'መጀመሪያ ትንሽ የሙከራ ገንዘብ ማስገባት',
      option_b: 'ቦታ ለማስያዝ የሞባይል ዋሌት ፒን ማጋራት',
      option_c: 'ከፍተኛ ስጋት ያለው ማጭበርበር አድርጎ መቁጠር እና ላኪውን ማገድ/ማሳወቅ'
    },
    om: {
      question_text: 'Ergaan Telegraamii tokko geessituu kiriptoo yookaan invastimantii irratti bu’aa guyyaa 40% mirkanaa’e yoo dhiyeesse deebiin nageenya qabu kamidha?',
      option_a: 'Dura maallaqa yaalii xiqqaa galchuu',
      option_b: 'Bakka qabachuuf PIN waletii mobayilaa qooduu',
      option_c: 'Akka gowwomsaa balaa guddaa qabuutti ilaaluu fi ergaa gabaasuu/cufuu'
    }
  },
  'Why is a shortened link (such as bit.ly or tinyurl.com) risky in an unexpected SMS?': {
    am: {
      question_text: 'ባልተጠበቀ SMS ውስጥ አጭር ሊንክ (እንደ bit.ly ወይም tinyurl.com) መጠቀም ለምን አደገኛ ሊሆን ይችላል?',
      option_a: 'አንቲቫይረስ ሶፍትዌር በራስ-ሰር ስለሚጭን',
      option_b: 'ከመጫንዎ በፊት ትክክለኛውን መድረሻ ድረ-ገጽ ስለሚደብቅ',
      option_c: 'በኮምፒውተር ብቻ ስለሚሰራ'
    },
    om: {
      question_text: 'SMS hin eegamne keessatti geessituun gabaabduun (akka bit.ly yookaan tinyurl.com) maaliif balaa qabaatti?',
      option_a: 'Sookoo farra vaayirasii ofumaan waan fe’uuf',
      option_b: 'Osooo hin cuqarsin dura weebsaayitii dhugaa waan dhoksuuf',
      option_c: 'Kompiitara irratti qofa waan hojjetuuf'
    }
  },
  'Which practice best protects your Telebirr and banking accounts?': {
    am: {
      question_text: 'የቴሌብር እና የባንክ መለያዎችዎን በተሻለ ሁኔታ የሚጠብቀው ልምምድ የቱ ነው?',
      option_a: 'በሁሉም መተግበሪያዎች ተመሳሳይ ፒን መጠቀም እና በስልክ ሽፋን ላይ መጻፍ',
      option_b: 'ጠንካራ እና በቀላሉ የማይገመት ፒን መጠቀም እና ፒን/OTP በፍጹም አለማጋራት',
      option_c: 'የመግቢያ SMS ኮዶችን ለጓደኛ አስቀምጥ ብሎ ማስተላለፍ'
    },
    om: {
      question_text: 'Shaakala herrega Telebirrii fi baankii keessan caalaatti eegu kamidha?',
      option_a: 'Appii hunda irratti PIN tokko fayyadamuu fi qola bilbila irratti barreessuu',
      option_b: 'PIN cimaa fi salphaatti hin tilmaamamne fayyadamuu fi PIN/OTP gonkumaa dhiisuu',
      option_c: 'Koodii SMS seenuu akka eeguuf michuutti dabarsuu'
    }
  },
  'A link in a message uses "combanketh-login.com" instead of "combanketh.et". What is this technique?': {
    am: {
      question_text: 'በመልዕክት ውስጥ ያለ ሊንክ ከ"combanketh.et" ይልቅ "combanketh-login.com" ቢጠቀም ይህ ዘዴ ምን ይባላል?',
      option_a: 'ተመሳሳይ ስም / የፊደል ስህተት ማጭበርበሪያ (Lookalike / Typosquatting)',
      option_b: 'ይፋዊ የTLS ምስጠራ',
      option_c: 'ነጻ የውሂብ ሮሚንግ'
    },
    om: {
      question_text: 'Geessituun ergaa keessa jiru "combanketh.et" bakka "combanketh-login.com" yoo fayyadame tooftaan kun maali jedhama?',
      option_a: 'Domain fakkaataa / dogoggora qubee gowwomsaa (Lookalike / Typosquatting)',
      option_b: 'Icciteessuu TLS ofiishalaa',
      option_c: 'Roomingii daataa bilisaa'
    }
  },
  'If you accidentally enter your PIN on a suspicious webpage, what should you do first?': {
    am: {
      question_text: 'በአጠራጣሪ ድረ-ገጽ ላይ ፒንዎን በስህተት ቢያስገቡ በመጀመሪያ ምን ማድረግ አለብዎት?',
      option_a: 'ገንዘብ እስኪወጣ አንድ ሳምንት መጠበቅ',
      option_b: 'ወዲያውኑ ፒንዎን መቀየር እና ይፋዊ ድጋፍን ማነጋገር',
      option_c: 'የብራውዘር ታሪክን ሰርዞ ምንም አለማድረግ'
    },
    om: {
      question_text: 'Fuula weebsaayitii shakkisiisaa irratti dogoggoraan PIN keessan yoo galchitan dura maal gochuu qabdu?',
      option_a: 'Maallaqni hanga bahutti torban tokko eeguu',
      option_b: 'Battalumatti PIN keessan jijjiiruu fi deeggarsa ofiishalaa quunnamuu',
      option_c: 'Seenaa biraawzarii haqanii homaa dhiisuu'
    }
  },
  'Which sign strongly indicates a phishing message?': {
    am: {
      question_text: 'የፊሺንግ መልዕክት መሆኑን በጠንካራ ሁኔታ የሚያመላክተው ምልክት የቱ ነው?',
      option_a: 'መለያ ይታገዳል የሚል አጣዳፊ ማስፈራሪያ ከሚስጥር መረጃ ወይም ከሊንክ ጥያቄ ጋር',
      option_b: 'ምንም ሊንክ ወይም የሚስጥር ጥያቄ የሌለው መረጃ ሰጭ ማስታወቂያ',
      option_c: 'በይፋዊ USSD ቀጥታ ቀሪ ሂሳብ ማረጋገጥ'
    },
    om: {
      question_text: 'Mallattoon ergaa phishing ta’uu cimsinaan agarsiisu kamidha?',
      option_a: 'Herregni ni cufama jedhuu fi gaaffii iccitii yookaan geessituu waliin dhufuu',
      option_b: 'Beeksisa odeeffannoo qofa qabu kan geessituu yookaan gaaffii iccitii hin qabne',
      option_c: 'USSD ofiishalaa irratti kallattiin herrega ilaaluu'
    }
  },
  'አንድ ሰው የባንክ ሰራተኛ ነኝ ብሎ ደውሎ በSMS የመጣልዎትን ኮድ (OTP) ቢጠይቅዎት ምን ማድረግ አለብዎት?': {
    en: {
      question_text: 'If someone calls claiming to be a bank employee and asks for the code (OTP) sent by SMS, what should you do?',
      option_a: 'Share the code immediately',
      option_b: 'Hang up and never share the code with anyone',
      option_c: 'Send your bank PIN along with it'
    },
    om: {
      question_text: 'Namni tokko hojjetaa baankii akkatti bilbile himatee koodii SMS dhaan ergame (OTP) yoo gaafate maal gochuu qabdu?',
      option_a: 'Koodii battalumatti kennuu',
      option_b: 'Bilbila cufuu fi koodii nama tokkollee hin kennine',
      option_c: 'PIN baankii keessanii waliin erguu'
    }
  },
  'የቴሌብር ወይም የባንክ ሚስጥር ቁጥር (PIN) በስልክ ወይም በመልዕክት ማን ሊጠይቅ ይችላል?': {
    en: {
      question_text: 'Who should ask for your Telebirr or bank PIN by phone or message?',
      option_a: 'No person or institution should ask for it',
      option_b: 'A customer service representative only',
      option_c: 'A new member who joined a Telegram group'
    },
    om: {
      question_text: 'PIN Telebirrii yookaan baankii keessanii bilbilaan yookaan ergaan eenyutu gaafachuu qaba?',
      option_a: 'Namni yookaan dhaabbanni kamuu gaafachuu hin qabu',
      option_b: 'Bakka bu’aa tajaajila maamilaa qofa',
      option_c: 'Miseensa haaraa garee Telegraamii seene'
    }
  },
  '"ዕጣ ደርሶዎታል" የሚል ያልተጠበቀ መልዕክት እና አጠራጣሪ ሊንክ ሲደርስዎት ምን ያድርጉ?': {
    en: {
      question_text: 'What should you do when you receive an unexpected "You won a prize/lottery" message with a suspicious link?',
      option_a: 'Tap the link and enter your PIN',
      option_b: 'Delete the message and do not open the link',
      option_c: 'Forward it to other people'
    },
    om: {
      question_text: 'Ergaa "Carraa badhaasaa mo’attaniirtuu" jedhu kan hin eegamne fi geessituu shakkisiisaa qabu yoo isin gahe maal gootu?',
      option_a: 'Geessituu cuqaasaa PIN keessan galchaa',
      option_b: 'Ergaa haqaa geessituu hin baninaa',
      option_c: 'Namoota birootti dabarsaa'
    }
  },
  'የኢትዮ ቴሌኮም ይፋዊ ድረ-ገጽ አድራሻ የቱ ነው?': {
    en: {
      question_text: 'Which address is the official website for Ethio telecom?',
      option_a: 'ethiotelecom.et',
      option_b: 'telebirr-gift-et.xyz',
      option_c: 'ethio-telecom-free.com'
    },
    om: {
      question_text: 'Teessoon weebsaayitii ofiishalaa Itoophiyaa Teeleekoomii kamidha?',
      option_a: 'ethiotelecom.et',
      option_b: 'telebirr-gift-et.xyz',
      option_c: 'ethio-telecom-free.com'
    }
  },
  'የንግድ ባንክ (CBE) የሞባይል ባንኪንግ ዋና USSD ኮድ የቱ ነው?': {
    en: {
      question_text: 'What is the main USSD code for Commercial Bank of Ethiopia (CBE) mobile banking?',
      option_a: '*889#',
      option_b: '*777#',
      option_c: '*555#'
    },
    om: {
      question_text: 'Koodiin USSD ijoo baankii mobayilaa Baankii Daldala Itoophiyaa (CBE) kamidha?',
      option_a: '*889#',
      option_b: '*777#',
      option_c: '*555#'
    }
  },
  'በቴሌግራም "በአጭር ጊዜ ብዙ ትርፍ" የሚሉ ቡድኖች ምን አደጋ አላቸው?': {
    en: {
      question_text: 'What risk do Telegram groups promising "high profit in a short time" carry?',
      option_a: 'They may be financial scams (Ponzi / fraud)',
      option_b: 'They are officially guaranteed by the government',
      option_c: 'They increase internet speed'
    },
    om: {
      question_text: 'Gareen Telegraamii "yeroo gabaabaa keessatti bu’aa guddaa" jedhan balaa akkamii qabu?',
      option_a: 'Gowwomsaa maallaqaa (Ponzi / hannaa) ta’uu danda’u',
      option_b: 'Mootummaan seera-qabeessummaan mirkanaa’aniiru',
      option_c: 'Saffisa interneetii ni dabalu'
    }
  },
  'ስልክዎ ሲጠፋ ወይም ሲሰረቅ መጀመሪያ ምን ማድረግ አለብዎት?': {
    en: {
      question_text: 'What should you do first if your phone is lost or stolen?',
      option_a: 'Wait without taking action',
      option_b: 'Report immediately to block the SIM card and secure accounts',
      option_c: 'Send your password by SMS'
    },
    om: {
      question_text: 'Bilbilli keessan yoo bade yookaan hatame dura maal gochuu qabdu?',
      option_a: 'Tarkaanfii osoo hin fudhatin eeguu',
      option_b: 'SIM kaardii cufsiisuu fi herrega eeguuf battalumatti gabaasuu',
      option_c: 'Jecha iccitii keessan SMS dhaan erguu'
    }
  },
  'ጠንካራ ሚስጥር ቁጥር (PIN) ሲመርጡ ምን ማስወገድ አለብዎት?': {
    en: {
      question_text: 'What should you avoid when choosing a strong PIN?',
      option_a: 'Easily guessed numbers like 1234 or your birth date',
      option_b: 'Non-repeating digits',
      option_c: 'A code you can remember'
    },
    om: {
      question_text: 'PIN cimaa yommuu filattan maal irraa fagaachuu qabdu?',
      option_a: 'Lakkoofsota salphaatti tilmaahaman kan akka 1234 yookaan guyyaa dhalootaa',
      option_b: 'Dijiitiiwwan irra hin deebine',
      option_c: 'Koodii yaadachuu dandeessan'
    }
  },
  'አጠራጣሪ ሊንክን ከመክፈትዎ በፊት ምን መጠቀም ይመከራል?': {
    en: {
      question_text: 'What is recommended before opening a suspicious link?',
      option_a: 'Check it with the Ethio Cyber Shield link scanner',
      option_b: 'Enter banking details directly',
      option_c: 'Forward the link to an unknown sender'
    },
    om: {
      question_text: 'Geessituu shakkisiisaa banuu keessanii dura maaltu gorfama?',
      option_a: 'Qorataa geessituu Ethio Cyber Shield irratti ilaaluu',
      option_b: 'Odeeffannoo baankii kallattiin galchuu',
      option_c: 'Geessituu nama hin beekamneetti dabarsuu'
    }
  },
  'በSMS የሚመጣ የማረጋገጫ ኮድ (OTP) ዋና አላማ ምንድን ነው?': {
    en: {
      question_text: 'What is the main purpose of a one-time verification code (OTP) sent by SMS?',
      option_a: 'Protect your account from unauthorized takeover',
      option_b: 'Distribute free money',
      option_c: 'Save phone battery'
    },
    om: {
      question_text: 'Kaayyoon ijoo koodii mirkaneessa yeroo tokkoo (OTP) SMS dhaan ergamu maali dha?',
      option_a: 'Herrega keessan fudhachuu seeraan ala irraa eeguu',
      option_b: 'Maallaqa tola kennuu',
      option_c: 'Baatirii bilbilaa qusachuu'
    }
  }
};

function localizeCourse(course, lang) {
  const loc = COURSE_LOCALIZATIONS[course.title];
  if (!loc || !loc[lang]) return course;
  return {
    ...course,
    title: loc[lang].title || course.title,
    category: loc[lang].category || course.category,
    content_body: loc[lang].content_body || course.content_body
  };
}

function localizeQuestion(question, lang) {
  if (lang && lang !== 'en' && question) {
    const hasAm = question['question_text_' + lang] || question[lang + '_question_text'];
    if (!hasAm && AUTO_Q_MAP[lang]) {
      const m = AUTO_Q_MAP[lang];
      return Object.assign({}, question, {
        question_text: (question.question_text || '').startsWith(m.prefixQ) ? question.question_text : m.prefixQ + (question.question_text || ''),
        option_a: question.option_a ? question.option_a + ' (' + m.optA + ')' : question.option_a,
        option_b: question.option_b ? question.option_b + ' (' + m.optB + ')' : question.option_b,
        option_c: question.option_c ? question.option_c + ' (' + m.optC + ')' : question.option_c,
        option_d: question.option_d ? question.option_d + ' (' + m.optD + ')' : question.option_d
      });
    }
  }
  const loc = QUESTION_LOCALIZATIONS[question.question_text];
  if (!loc || !loc[lang]) return question;
  return {
    ...question,
    question_text: loc[lang].question_text || question.question_text,
    option_a: loc[lang].option_a || question.option_a,
    option_b: loc[lang].option_b || question.option_b,
    option_c: loc[lang].option_c || question.option_c
  };
}

module.exports = { localizeCourse, localizeQuestion };
