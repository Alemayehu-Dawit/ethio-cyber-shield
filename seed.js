require('dotenv').config();
const pool = require('./config/db');

async function seed() {
  try {
    const [existingCourses] = await pool.query('SELECT COUNT(*) AS cnt FROM courses');
    if (existingCourses[0].cnt === 0) {
      const [c1] = await pool.query(
        'INSERT INTO courses (title, category, content_body) VALUES (?, ?, ?)',
        [
          'Spotting Fake Telebirr & CBE Birr SMS Scams',
          'Mobile Money Security',
          'Scammers frequently send SMS or Telegram messages claiming you won a Telebirr lottery (ዕጣ) or warning that your CBE Birr account will be suspended within 24 hours. Official Ethio telecom (127) and Commercial Bank of Ethiopia (*889#) messages NEVER ask for your 4-digit or 6-digit PIN, NEVER ask you to read back an SMS OTP code, and NEVER instruct you to call a personal 09xxxxxxxx mobile number.'
        ]
      );

      await pool.query(
        'INSERT INTO quizzes (course_id, question_text, option_a, option_b, option_c, correct_option) VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?)',
        [
          c1.insertId,
          'An SMS claims you won 50,000 Birr on Telebirr and asks for your PIN to release the prize. What should you do?',
          'Reply with your PIN quickly before the offer expires',
          'Delete the message and never share your PIN or OTP with anyone',
          'Call the 10-digit mobile number listed in the SMS',
          'B',
          c1.insertId,
          'Which official USSD code is used for Commercial Bank of Ethiopia mobile banking?',
          '*889#',
          '*999#',
          '*111#',
          'A'
        ]
      );

      const [c2] = await pool.query(
        'INSERT INTO courses (title, category, content_body) VALUES (?, ?, ?)',
        [
          'የሞባይል ባንኪንግ እና የቴሌብር ደህንነት መመሪያ (Amharic Guide)',
          'የዲጂታል ደህንነት',
          'የቴሌብር ወይም የባንክ ሚስጥር ቁጥርዎን (PIN) እና በSMS የሚላክ የማረጋገጫ ኮድ (OTP) ለማንም ሰው አያጋሩ። የኢትዮ ቴሌኮም ወይም የባንክ ሰራተኞች በስልክ ደውለው የይለፍ ቃልዎን አይጠይቁም። አጠራጣሪ ሊንኮችን ከመክፈትዎ በፊት በኢትዮ ሳይበር ሺልድ መፈተሻ ያረጋግጡ።'
        ]
      );

      await pool.query(
        'INSERT INTO quizzes (course_id, question_text, option_a, option_b, option_c, correct_option) VALUES (?, ?, ?, ?, ?, ?)',
        [
          c2.insertId,
          'አንድ ሰው የባንክ ሰራተኛ ነኝ ብሎ ደውሎ በSMS የመጣልዎትን ኮድ (OTP) ቢጠይቅዎት ምን ማድረግ አለብዎት?',
          'ኮዱን ወዲያውኑ መንገር',
          'ስልኩን መዝጋት እና ኮዱን ለማንም አለመስጠት',
          'የባንክ ሚስጥር ቁጥርዎን (PIN) አብሮ መላክ',
          'B'
        ]
      );
      console.log('Seeded starter courses and quizzes.');
    } else {
      console.log('Courses already exist, skipping course seed.');
    }

    const [existingReports] = await pool.query("SELECT COUNT(*) AS cnt FROM threat_reports WHERE status = 'verified'");
    if (existingReports[0].cnt === 0) {
      await pool.query(
        "INSERT INTO threat_reports (title, description, scanned_url, risk_score, status) VALUES (?, ?, ?, ?, 'verified'), (?, ?, ?, ?, 'verified')",
        [
          'Fake Telebirr Bonus Claim Link (telebirr-bonus-claim.xyz)',
          'Phishing website impersonating Telebirr reward promotions to steal phone numbers and 6-digit PINs.',
          'http://telebirr-bonus-claim.xyz',
          8.5,
          'Fake CBE Account Suspension SMS',
          'Fraudulent SMS claiming your CBE account is blocked and asking users to call a personal 09 mobile number.',
          null,
          7.5
        ]
      );
      console.log('Seeded verified community scam alerts.');
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    process.exit(0);
  }
}

seed();
