import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Compass, Globe2, Heart,
  Menu, Plane, Search, ShieldCheck, Star, Users, X,
} from 'lucide-react'
import './App.css'

type Tour = { slug: string; title: string; country: string; duration: string; price: number; image: string; type: string; rating: number }
type PaymentOption = { id: string; label: string; details: Array<{ label: string; value: string }> }
const photos = {
  switzerland: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=2000&q=85',
  hunza: 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80',
  turkey: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80',
  dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
  thailand: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1200&q=80',
  maldives: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
  malaysia: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80',
  skardu: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
  mountain: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85',
}
const CurrencyContext = createContext({ currency: 'PKR', setCurrency: (_currency: string) => {} })
type Language = 'English' | 'Urdu' | 'Arabic'
const LanguageContext = createContext({ language: 'English' as Language, setLanguage: (_language: Language) => {} })
const translations: Record<Exclude<Language, 'English'>, Record<string, string>> = {
  Urdu: {
    Explore: 'سیر و سیاحت', 'Tour Guide': 'ٹور گائیڈ', Blog: 'بلاگ', 'About Us': 'ہمارے بارے میں', 'Contact Us': 'رابطہ کریں',
    'Learn More': 'مزید جانیں', 'Sign in': 'سائن اِن', 'Book a Tour Plan': 'سفر کا منصوبہ بنائیں',
    Support: 'مدد', Information: 'معلومات', 'Come say hello': 'رابطہ کریں', 'Get seasonal deals': 'سفر کی تازہ تجاویز',
    'Your email address': 'آپ کا ای میل ایڈریس', Subscribe: 'سبسکرائب کریں', Home: 'ہوم',
    Destinations: 'منزلیں', 'Tour packages': 'ٹور پیکجز', 'Our guides': 'ہمارے گائیڈز', 'Plan a trip': 'سفر کا منصوبہ بنائیں',
    'Frequently asked questions': 'اکثر پوچھے گئے سوالات', 'Visa information': 'ویزا کی معلومات', Reviews: 'آرا', 'Photo gallery': 'تصاویر کی گیلری',
    'About Safarnama': 'سفرنامہ کے بارے میں', 'Contact us': 'رابطہ کریں', 'Terms & conditions': 'شرائط و ضوابط', 'Privacy policy': 'رازداری کی پالیسی', 'Refund policy': 'رقم واپسی کی پالیسی',
    'Licensed tour operator arranging international and domestic journeys with the warmth of Pakistani hospitality.': 'پاکستانی مہمان نوازی کے ساتھ ملکی اور بین الاقوامی سفروں کا انتظام کرنے والا لائسنس یافتہ ٹور آپریٹر۔',
    'Thoughtful trip ideas, occasional offers. No noise.': 'سفر کے عمدہ خیالات اور کبھی کبھار خصوصی پیشکشیں۔ غیر ضروری پیغامات نہیں۔',
    'You are on the list. Look out for our next trip.': 'آپ کی رکنیت شامل ہو گئی ہے۔ اگلے سفر کی اطلاع کا انتظار کریں۔',
    'Newsletter service is unavailable right now. Please try again later.': 'نیوز لیٹر سروس فی الحال دستیاب نہیں۔ براہ کرم بعد میں دوبارہ کوشش کریں۔',
    'A little farther. A lot more wonder.': 'ذرا آگے، بہت سے نئے حیرت انگیز تجربے۔', 'The Home of Hospitality': 'مہمان نوازی کا گھر',
    'Curated journeys, made personal': 'آپ کے لیے منتخب کردہ سفر', 'Where to?': 'کہاں جانا ہے؟', 'Choose a destination': 'منزل منتخب کریں',
    'When?': 'کب؟', '2 travellers': '2 مسافر', '1 traveller': '1 مسافر', '3 travellers': '3 مسافر', '4+ travellers': '4 یا زیادہ مسافر',
    'Search trips': 'سفر تلاش کریں', 'FIND YOUR SOMEWHERE': 'اپنی منزل تلاش کریں', 'Places that stay with you': 'یادوں میں بس جانے والی جگہیں',
    'From the stillness of the north to cities that never stop surprising.': 'شمال کے پُرسکون مناظر سے لے کر حیرتوں سے بھرے شہروں تک۔',
    'Explore all places': 'تمام مقامات دیکھیں', 'THE GOOD PART STARTS HERE': 'اچھا سفر یہاں سے شروع ہوتا ہے',
    'Small details make a big difference. Every itinerary is designed with care.': 'چھوٹی تفصیلات بڑا فرق ڈالتی ہیں۔ ہر سفر احتیاط سے ترتیب دیا گیا ہے۔',
    'All our journeys': 'ہمارے تمام سفر', 'THE SAFARNAMA WAY': 'سفرنامہ کا انداز', 'Travel well.': 'اچھا سفر کریں۔',
    'Feel at home.': 'اپنائیت محسوس کریں۔', "Good trips don't happen by accident. They're made by people who care about all the little things.": 'اچھے سفر اتفاق سے نہیں ہوتے۔ انہیں وہ لوگ ترتیب دیتے ہیں جو ہر چھوٹی بات کا خیال رکھتے ہیں۔',
    'Why travel with us': 'ہمارے ساتھ کیوں سفر کریں', 'Thoughtfully planned': 'سوچ سمجھ کر ترتیب دیا گیا',
    'Every detail considered, every step of the way.': 'ہر مرحلے پر ہر تفصیل کا خیال۔', 'People make the place': 'لوگ ہی جگہ کو خاص بناتے ہیں',
    'Local guides who become your favourite part.': 'مقامی گائیڈ جو آپ کے سفر کا پسندیدہ حصہ بن جائیں۔', 'Room to roam': 'آزادی سے گھومیں',
    'Flexible journeys, never just a checklist.': 'لچکدار سفر، محض کاموں کی فہرست نہیں۔', 'EASY AS IT SHOULD BE': 'آسان، جیسا ہونا چاہیے',
    'From daydream to departure': 'خیال سے روانگی تک', 'Find your somewhere': 'اپنی منزل تلاش کریں',
    'Browse trips that feel like you.': 'اپنے مزاج کے مطابق سفر دیکھیں۔', 'Make it yours': 'اسے اپنا سفر بنائیں',
    'Tell us what matters and we’ll tailor the details.': 'ہمیں بتائیں آپ کے لیے کیا اہم ہے، ہم تفصیلات آپ کے مطابق بنائیں گے۔',
    'Leave the rest to us': 'باقی ہم پر چھوڑ دیں', 'From the first hello to the journey home.': 'پہلی ملاقات سے واپسی تک ہم ساتھ ہیں۔',
    'KIND WORDS, REAL JOURNEYS': 'سچے سفر، خوبصورت تاثرات', 'More traveller stories': 'مسافروں کی مزید کہانیاں',
    'A NOTE FROM THE ROAD': 'سفرنامے کی طرف سے ایک پیغام', 'Your next favourite place': 'آپ کی اگلی پسندیدہ جگہ',
    'is out there.': 'آپ کا انتظار کر رہی ہے۔', 'Let’s plan it': 'آئیے منصوبہ بنائیں',
    EXPLORE: 'دریافت کریں', SWITZERLAND: 'سوئٹزرلینڈ', 'Travel month': 'سفر کا مہینہ', 'Number of travellers': 'مسافروں کی تعداد',
    From: 'قیمت', View: 'دیکھیں', ' / person': ' / فی فرد',
    'LOCAL FAVOURITE': 'مقامی پسندیدہ', 'MADE FOR TWO': 'دو افراد کے لیے', 'CURATED ESCAPE': 'منتخب سفر',
    'Add to wishlist': 'پسندیدہ فہرست میں شامل کریں', 'Remove from wishlist': 'پسندیدہ فہرست سے ہٹائیں',
    '8 days · 7 nights': '8 دن · 7 راتیں', '7 days · 6 nights': '7 دن · 6 راتیں', '5 days · 4 nights': '5 دن · 4 راتیں',
    '6 days · 5 nights': '6 دن · 5 راتیں', '4 days · 3 nights': '4 دن · 3 راتیں',
    'Switzerland: Lucerne, Interlaken & Zurich': 'سوئٹزرلینڈ: لوسرن، انٹرلاکن اور زیورخ',
    'Turkey: Istanbul & Cappadocia': 'ترکیہ: استنبول اور کپادوکیہ',
    'Dubai: City & Desert Experience': 'دبئی: شہر اور صحرا کا تجربہ',
    'Thailand: Bangkok & Phuket': 'تھائی لینڈ: بنکاک اور فوکٹ',
    'Malaysia: Kuala Lumpur & Langkawi': 'ملائیشیا: کوالالمپور اور لنکاوی',
    'Azerbaijan: Baku & Gabala': 'آذربائیجان: باکو اور گابالا',
    'Maldives: Resort Escape': 'مالدیپ: ریزورٹ میں قیام',
    'Hunza & Skardu Explorer': 'ہنزہ اور اسکردو کی سیر',
    'Swat, Kalam & Malam Jabba': 'سوات، کالام اور مالم جبہ',
    Switzerland: 'سوئٹزرلینڈ', Europe: 'یورپ', 'Hunza Valley': 'وادی ہنزہ', Pakistan: 'پاکستان', Istanbul: 'استنبول',
    Turkey: 'ترکیہ', Dubai: 'دبئی', UAE: 'متحدہ عرب امارات', Maldives: 'مالدیپ', 'Indian Ocean': 'بحر ہند',
    Langkawi: 'لنکاوی', Malaysia: 'ملائیشیا', International: 'بین الاقوامی', Domestic: 'ملکی', Honeymoon: 'ہنی مون',
    'Plan your trip': 'اپنا سفر ترتیب دیں', 'Payment method': 'ادائیگی کا طریقہ', 'Payment status': 'ادائیگی کی حالت',
    Reference: 'حوالہ', Traveller: 'مسافر', 'Sign in to view your account': 'اپنا اکاؤنٹ دیکھنے کے لیے سائن اِن کریں',
    'Sign in to manage your details': 'اپنی تفصیلات سنبھالنے کے لیے سائن اِن کریں', 'Loading your profile…': 'آپ کا پروفائل لوڈ ہو رہا ہے…',
    'Full name': 'پورا نام', Address: 'پتہ', 'Your profile details have been saved.': 'آپ کے پروفائل کی تفصیلات محفوظ ہو گئی ہیں۔',
    'Save changes': 'تبدیلیاں محفوظ کریں', 'Your next favourite is out there': 'آپ کی اگلی پسندیدہ منزل منتظر ہے',
    'Save journeys you love and they’ll find their way here.': 'اپنے پسندیدہ سفر محفوظ کریں، وہ یہاں دکھائی دیں گے۔',
    'Explore journeys': 'سفر دیکھیں', 'Your journey starts here': 'آپ کا سفر یہاں سے شروع ہوتا ہے',
    'There are no bookings yet. Find a place that feels like you.': 'ابھی کوئی بکنگ نہیں۔ اپنی پسند کی منزل تلاش کریں۔',
    'Browse journeys': 'سفر دیکھیں', 'YOUR NEXT JOURNEY': 'آپ کا اگلا سفر',
    'Somewhere wonderful is waiting.': 'ایک خوبصورت منزل آپ کی منتظر ہے۔',
    'Start exploring a little closer to your next adventure.': 'اپنی اگلی مہم کے لیے منزلیں دیکھنا شروع کریں۔',
    'Find your next trip': 'اپنا اگلا سفر تلاش کریں', 'Booking requests': 'بکنگ کی درخواستیں', 'Saved journeys': 'محفوظ کردہ سفر',
    'TRAVEL, THOUGHTFULLY': 'سوچ سمجھ کر سفر کریں',
    'All journeys': 'تمام سفر', journeys: 'سفر', 'Find a trip or destination': 'سفر یا منزل تلاش کریں',
    'No journeys found just yet': 'ابھی کوئی سفر نہیں ملا', 'Try a different search, or tell us what you’re looking for.': 'دوسری تلاش کریں یا ہمیں بتائیں کہ آپ کیا ڈھونڈ رہے ہیں۔',
    'Plan a custom trip': 'اپنی مرضی کا سفر بنائیں', 'NOT QUITE FOUND IT?': 'اپنی پسند نہیں ملی؟',
    'Tell us what you have in mind.': 'اپنے خیال کے بارے میں بتائیں۔', 'Plan your own trip': 'اپنا سفر ترتیب دیں',
    'A GOOD WAY TO GET AWAY': 'سفر کا بہترین انداز', 'More than a place on the map.': 'نقشے پر ایک جگہ سے کہیں بڑھ کر۔',
    'Thoughtfully paced days, comfortable stays, local hosts and plenty of room to make it your own. Our team is with you from your first question to the journey home.': 'سوچے سمجھے دن، آرام دہ قیام، مقامی میزبان اور سفر کو اپنی مرضی کے مطابق بنانے کی آزادی۔ پہلے سوال سے گھر واپسی تک ہماری ٹیم آپ کے ساتھ ہے۔',
    'Small-group friendly': 'چھوٹے گروپ کے لیے موزوں', 'Local guides': 'مقامی گائیڈز', 'Visa guidance': 'ویزا کی رہنمائی', 'Halal-friendly options': 'حلال کھانے کے اختیارات',
    'YOUR JOURNEY STARTS HERE': 'آپ کا سفر یہاں سے شروع ہوتا ہے', 'Choose a departure': 'روانگی کی تاریخ منتخب کریں',
    adults: 'بالغ', 'Estimated total': 'متوقع کل رقم', 'Start booking': 'بکنگ شروع کریں',
    'Ask us on WhatsApp': 'WhatsApp پر پوچھیں', 'A LITTLE SNEAK PEEK': 'سفر کی ایک جھلک',
    'A considered escape with the details taken care of.': 'ایسا سوچا سمجھا سفر جس کی ہر تفصیل کا خیال رکھا جائے۔',
    'Your trip': 'آپ کا سفر', 'Add-ons': 'اضافی سہولتیں', Review: 'جائزہ', Payment: 'ادائیگی',
    'Your next chapter begins': 'آپ کے سفر کا نیا باب شروع ہوتا ہے', Booking: 'بکنگ', 'per person': 'فی فرد',
    'I agree to receive booking updates on WhatsApp (optional).': 'میں WhatsApp پر بکنگ کی تازہ اطلاعات وصول کرنے پر رضامند ہوں (اختیاری)۔',
    'Remove one traveller': 'ایک مسافر کم کریں', 'Add one traveller': 'ایک مسافر بڑھائیں',
    'exact pricing confirmed by our team.': 'حتمی قیمت ہماری ٹیم تصدیق کرے گی۔',
    'I agree to the': 'میں ان سے اتفاق کرتا/کرتی ہوں:', and: 'اور',
    'Office 12, 2nd Floor, Business Plaza': 'دفتر 12، دوسری منزل، بزنس پلازہ',
    'Blue Area, Islamabad, Pakistan': 'بلیو ایریا، اسلام آباد، پاکستان',
    'Monday – Saturday · 10:00–19:00 PKT': 'پیر تا ہفتہ · 10:00–19:00 پاکستانی وقت',
    'Chat with us on WhatsApp': 'WhatsApp پر ہم سے بات کریں',
    'Everything was arranged perfectly, from visa to halal meals. Our guide made the trip special for the kids.': 'ویزا سے لے کر حلال کھانوں تک ہر چیز بہترین طریقے سے ترتیب دی گئی۔ ہمارے گائیڈ نے بچوں کے لیے سفر کو خاص بنا دیا۔',
    'Turkey, 7 days': 'ترکیہ، 7 دن',
    'Days with room to breathe': 'سکون سے گزرنے والے دن', 'A sample itinerary — your final day-by-day plan is tailored to your departure.': 'یہ ایک نمونہ منصوبہ ہے — حتمی روزانہ شیڈول آپ کی روانگی کے مطابق ہوگا۔',
    DAY: 'دن', 'Arrive & settle in': 'پہنچیں اور آرام سے قیام کریں', 'Take the scenic route': 'خوبصورت راستہ اختیار کریں',
    'A day to explore': 'گھومنے پھرنے کا دن', 'Local flavours & little finds': 'مقامی ذائقے اور چھوٹی دریافتیں', 'The long way home': 'واپسی کا خوبصورت سفر',
    'A gentle start, a warm welcome from your local host, and time to discover the neighbourhood at your own pace. Breakfast included.': 'آرام دہ آغاز، مقامی میزبان کی پُرتپاک خوش آمدید اور اپنی رفتار سے آس پاس کی جگہیں دیکھنے کا وقت۔ ناشتہ شامل ہے۔',
    'YOU MIGHT ALSO LOVE': 'آپ کو یہ بھی پسند آ سکتا ہے', 'A few more places to go': 'چند مزید مقامات',
    'Your trip details': 'آپ کے سفر کی تفصیلات', 'Let’s get the basics in place.': 'آئیے بنیادی تفصیلات طے کریں۔',
    'Departure date': 'روانگی کی تاریخ', '4 travellers': '4 مسافر',
    'Estimated from': 'ابتدائی تخمینہ',
    'Who’s coming along?': 'آپ کے ساتھ کون سفر کرے گا؟',
    'Just the lead traveller for now. We’ll collect passport details securely later.': 'فی الحال صرف مرکزی مسافر کی تفصیلات درکار ہیں۔ پاسپورٹ کی معلومات بعد میں محفوظ طریقے سے لی جائیں گی۔',
    'Full name as on passport': 'پاسپورٹ کے مطابق پورا نام', 'Your full name': 'آپ کا پورا نام',
    'Make it extra special': 'اپنے سفر کو خاص بنائیں', 'Choose anything you’d like us to include. No payment is taken here.': 'وہ اضافی سہولتیں منتخب کریں جو آپ چاہتے ہیں۔ یہاں کوئی ادائیگی نہیں لی جائے گی۔',
    'Visa assistance': 'ویزا میں مدد', 'Travel insurance': 'سفری انشورنس', 'Airport pickup': 'ایئرپورٹ سے پک اَپ', 'Room upgrade': 'کمرے کی بہتر سہولت',
    Recommended: 'تجویز کردہ', 'Everything look right?': 'کیا سب درست ہے؟',
    'Our team will confirm availability, final rates and details with you before payment.': 'ادائیگی سے پہلے ہماری ٹیم دستیابی، حتمی قیمت اور تفصیلات کی تصدیق کرے گی۔',
    Journey: 'سفر', Duration: 'دورانیہ', 'From / person': 'فی فرد قیمت', 'booking terms': 'بکنگ کی شرائط',
    'privacy policy': 'رازداری کی پالیسی',
    'This is a booking request — payment will be arranged securely with our team.': 'یہ بکنگ کی درخواست ہے — ہماری ٹیم محفوظ طریقے سے ادائیگی کا انتظام کرے گی۔',
    'Thanks for choosing Safarnama.': 'سفرنامہ منتخب کرنے کا شکریہ۔', 'View my bookings': 'میری بکنگز دیکھیں',
    'Create your account': 'اپنا اکاؤنٹ بنائیں', 'Sign in to your account': 'اپنے اکاؤنٹ میں سائن اِن کریں',
    'Your saved places and bookings, all in one place.': 'آپ کے محفوظ مقامات اور بکنگز، سب ایک جگہ۔', 'Good to have you back.': 'آپ کی واپسی خوش آئند ہے۔',
    Password: 'پاس ورڈ', 'Create account': 'اکاؤنٹ بنائیں', 'Already travelling with us?': 'کیا آپ پہلے سے ہمارے ساتھ سفر کر رہے ہیں؟',
    'New to Safarnama?': 'سفرنامہ پر نئے ہیں؟', 'Create an account': 'اکاؤنٹ بنائیں', 'Forgot your password?': 'پاس ورڈ بھول گئے؟',
    'Forgot your password': 'پاس ورڈ بھول گئے',
    'YOUR KIND OF TRIP': 'آپ کے سفر کی نوعیت', 'A REAL PERSON WILL REPLY': 'ہماری ٹیم آپ سے رابطہ کرے گی',
    'We’ll make it feel like yours.': 'ہم اسے آپ کی پسند کے مطابق بنائیں گے۔', 'Tell us what’s on your mind.': 'اپنی بات ہمیں بتائیں۔',
    'Share what you know so far. We’ll take it from there, no pressure and no cookie-cutter plans.': 'اب تک کی معلومات بتائیں۔ باقی ہم سنبھال لیں گے، بغیر کسی دباؤ یا روایتی منصوبے کے۔',
    'Questions, ideas, a place you can’t stop thinking about — we’re listening.': 'سوال ہو، خیال ہو یا کوئی پسندیدہ جگہ — ہم سن رہے ہیں۔',
    'A travel advisor replies within 24 hours': 'سفر کا مشیر 24 گھنٹوں میں جواب دے گا', 'No obligation, just a helpful conversation': 'کوئی پابندی نہیں، صرف مددگار گفتگو',
    'Where would you like to go?': 'آپ کہاں جانا چاہتے ہیں؟', 'Destination(s)': 'منزل(یں)', 'When are you thinking?': 'آپ کب سفر کرنا چاہتے ہیں؟',
    'How long?': 'سفر کا دورانیہ', 'Not sure yet': 'ابھی طے نہیں', 'Long weekend': 'طویل ویک اینڈ', 'About a week': 'تقریباً ایک ہفتہ', 'Two weeks or more': 'دو ہفتے یا اس سے زیادہ',
    'Who’s coming?': 'آپ کے ساتھ کون سفر کرے گا؟', 'Travellers': 'مسافر', 'Anything we should know?': 'کیا ہمیں کچھ اور جاننا چاہیے؟',
    '2 adults': '2 بالغ', '1 adult': '1 بالغ', '2 adults, 1 child': '2 بالغ، 1 بچہ', 'Family of four': 'چار افراد کا خاندان', 'Group of friends': 'دوستوں کا گروپ',
    'Hunza, Istanbul, somewhere new…': 'ہنزہ، استنبول یا کوئی نئی جگہ…', 'Children’s ages, accessibility needs, pace of travel…': 'بچوں کی عمریں، رسائی کی ضروریات، سفر کی رفتار…',
    'What does a great trip look like?': 'آپ کا بہترین سفر کیسا ہوگا؟', 'Approximate budget': 'تقریبی بجٹ', 'Stay style': 'قیام کا انداز',
    'Help me work it out': 'رہنمائی درکار ہے', 'Comfortable & welcoming': 'آرام دہ اور پُرتپاک', 'Simple and local': 'سادہ اور مقامی', 'A little extra special': 'کچھ خاص',
    Interests: 'دلچسپیاں', 'Food, nature, culture, a little bit of everything…': 'کھانا، فطرت، ثقافت یا سب کچھ…', 'Halal meal options matter to me': 'حلال کھانے کا انتظام میرے لیے اہم ہے',
    'Where can we reach you?': 'ہم آپ سے کیسے رابطہ کریں؟', 'Send us a note': 'ہمیں پیغام بھیجیں', 'Your name': 'آپ کا نام',
    'Email address': 'ای میل ایڈریس', 'Phone number': 'فون نمبر', 'Destination you’re interested in': 'آپ کی پسندیدہ منزل', Optional: 'اختیاری', 'Your message': 'آپ کا پیغام',
    'I agree to receive updates about this request on WhatsApp (optional).': 'میں WhatsApp پر اس درخواست کی تازہ اطلاعات وصول کرنے پر رضامند ہوں (اختیاری)۔',
    'Next step': 'اگلا مرحلہ', Back: 'واپس', 'Send my request': 'درخواست بھیجیں',
    'Arrange with travel advisor': 'سفر کے مشیر کے ذریعے ادائیگی', 'Bank transfer': 'بینک ٹرانسفر', JazzCash: 'جاز کیش', Easypaisa: 'ایزی پیسہ',
    'Choose how to pay': 'ادائیگی کا طریقہ منتخب کریں', 'Preferred payment method': 'ادائیگی کا پسندیدہ طریقہ',
    'Payment is manual; no monthly payment service is used.': 'ادائیگی دستی طور پر ہوگی؛ کسی ماہانہ ادائیگی سروس کی ضرورت نہیں۔',
    'Payment options are unavailable. Please try again later.': 'ادائیگی کے طریقے دستیاب نہیں۔ براہ کرم بعد میں دوبارہ کوشش کریں۔',
    'Only transfer after our advisor confirms your trip. Add the transaction reference if you have already paid.': 'رقم صرف اس وقت منتقل کریں جب ہمارا مشیر سفر کی تصدیق کر دے۔ اگر ادائیگی کر چکے ہیں تو ٹرانزیکشن حوالہ درج کریں۔',
    'Request this booking': 'بکنگ کی درخواست بھیجیں',
    'Transaction reference (optional)': 'ٹرانزیکشن حوالہ (اختیاری)', Bank: 'بینک', 'Account name': 'اکاؤنٹ کا نام', 'Account number': 'اکاؤنٹ نمبر', IBAN: 'آئی بین', 'JazzCash number': 'جاز کیش نمبر', 'Easypaisa number': 'ایزی پیسہ نمبر',
    'Awaiting payment': 'ادائیگی کا انتظار', 'Pending verification': 'تصدیق زیرِ التوا', Verified: 'تصدیق شدہ', Rejected: 'مسترد',
    'Payment instructions': 'ادائیگی کی ہدایات', 'We’ll take it from here.': 'اب باقی ہم سنبھالیں گے۔', 'Your reference:': 'آپ کا حوالہ:',
    'This is a request confirmation, not a payment receipt. Our travel advisor will follow up with availability and secure payment options.': 'یہ درخواست کی تصدیق ہے، ادائیگی کی رسید نہیں۔ ہمارا مشیر دستیابی کی تصدیق اور محفوظ ادائیگی کے طریقوں کے لیے آپ سے رابطہ کرے گا۔',
    'Go to my bookings': 'میری بکنگز دیکھیں',
    'A world of somewhere': 'ایک نئی دنیا، ایک نئی منزل', 'GO A LITTLE FURTHER': 'ذرا آگے نکلیں',
    'Big landscapes, small moments, and places that make you feel something.': 'وسیع مناظر، چھوٹے خوبصورت لمحے، اور ایسے مقامات جو دل کو چھو جائیں۔',
    'Journeys worth the miles': 'ایسے سفر جو ہر میل کے قابل ہوں', 'OUR JOURNEYS': 'ہمارے سفر',
    'Considered itineraries, good people, and just the right amount of adventure.': 'سوچے سمجھے منصوبے، اچھے لوگ اور مناسب مہم جوئی۔',
    'Meet your people': 'اپنے ہم سفر لوگوں سے ملیے', 'THE ONES WHO KNOW': 'وہ لوگ جو یہاں کے راز جانتے ہیں',
    'Local experts, big-hearted hosts, and storytellers of the places they call home.': 'مقامی ماہرین، مہمان نواز میزبان اور اپنے شہر کی کہانیاں سنانے والے۔',
    'Notes from the road': 'سفر کی ڈائری', 'FIELD NOTES': 'سفرنامے کے نوٹس',
    'Practical advice, stories worth sharing, and a little inspiration for your next trip.': 'کارآمد مشورے، سنانے کے لائق کہانیاں اور اگلے سفر کے لیے تھوڑی ترغیب۔',
    'Travel, with heart': 'دل سے سفر', 'OUR STORY': 'ہماری کہانی',
    'We believe the best journeys bring people closer — to places, to each other, and to themselves.': 'ہمارا یقین ہے کہ بہترین سفر لوگوں کو مقامات، ایک دوسرے اور اپنے آپ کے قریب لاتے ہیں۔',
    'A little more of the world': 'دنیا کا ایک اور خوبصورت گوشہ', 'POSTCARDS FROM OUT THERE': 'دور دیس سے تصویری پیغامات',
    'A glimpse of the places, people and small moments we bring home.': 'ان مقامات، لوگوں اور چھوٹے لمحوں کی جھلک جو ہم اپنے ساتھ گھر لاتے ہیں۔',
    'The stories they bring home': 'وہ کہانیاں جو مسافر ساتھ لاتے ہیں', 'TRAVELLER STORIES': 'مسافروں کی کہانیاں',
    'The best recommendation is a friend who has already been.': 'بہترین سفارش اُس دوست کی ہوتی ہے جو وہاں جا چکا ہو۔',
    'A few good answers': 'چند اہم جواب', 'GOOD TO KNOW': 'جاننا مفید ہے',
    'The practical bits, made simple. Still have a question? We’re right here.': 'ضروری معلومات آسان انداز میں۔ کوئی سوال ہو تو ہم یہیں ہیں۔',
    'The paperwork, handled': 'دستاویزات کا انتظام', 'TRAVEL SMARTER': 'سمجھ داری سے سفر کریں',
    'A helpful starting point for travel documents. Requirements can change — we’ll help you check.': 'سفری دستاویزات کے لیے مفید رہنمائی۔ تقاضے بدل سکتے ہیں، ہم جانچنے میں مدد کریں گے۔',
    'Welcome back': 'خوش آمدید', 'YOUR TRAVEL SPACE': 'آپ کا سفری اکاؤنٹ',
    'Sign in to find your bookings, saved trips and personal details.': 'اپنی بکنگز، محفوظ سفر اور ذاتی تفصیلات دیکھنے کے لیے سائن اِن کریں۔',
    'The first step is yours': 'پہلا قدم آپ کا ہے', 'JOIN US': 'ہمارے ساتھ شامل ہوں',
    'Create an account to keep your plans, bookings and favourite places together.': 'اپنے منصوبوں، بکنگز اور پسندیدہ مقامات کو ایک جگہ رکھنے کے لیے اکاؤنٹ بنائیں۔',
    'A fresh start': 'نئی شروعات', 'ACCOUNT HELP': 'اکاؤنٹ میں مدد',
    'Enter the email linked to your account and we’ll send password reset instructions.': 'اپنے اکاؤنٹ سے منسلک ای میل درج کریں، ہم پاس ورڈ دوبارہ ترتیب دینے کی ہدایات بھیجیں گے۔',
    'THE IMPORTANT BITS': 'اہم معلومات',
    'Clear expectations help make every journey better.': 'واضح معلومات ہر سفر کو بہتر بناتی ہیں۔',
    'Your privacy matters': 'آپ کی رازداری اہم ہے', 'PRIVACY POLICY': 'رازداری کی پالیسی',
    'We treat your personal information with care and only use it to help with your journey.': 'ہم آپ کی ذاتی معلومات کی حفاظت کرتے ہیں اور انہیں صرف آپ کے سفر میں مدد کے لیے استعمال کرتے ہیں۔',
    'Changes happen': 'منصوبے بدل سکتے ہیں', 'CANCELLATION & REFUNDS': 'منسوخی اور رقم واپسی',
    'Here is how changes and cancellations are handled.': 'یہاں تبدیلیوں اور منسوخی کے طریقہ کار کی وضاحت ہے۔',
    'Your travel dashboard': 'آپ کا سفری ڈیش بورڈ', 'GOOD TO SEE YOU': 'آپ کو دیکھ کر خوشی ہوئی',
    'Your next trip, saved journeys and account details, all in one place.': 'آپ کا اگلا سفر، محفوظ سفر اور اکاؤنٹ کی تفصیلات، سب ایک جگہ۔',
    'Your journeys': 'آپ کے سفر', BOOKINGS: 'بکنگز',
    'Keep an eye on upcoming plans and revisit the trips you have taken.': 'آنے والے منصوبے دیکھیں اور اپنے گزشتہ سفروں کو پھر سے یاد کریں۔',
    'Saved for later': 'بعد کے لیے محفوظ', 'YOUR WISHLIST': 'آپ کی پسندیدہ فہرست',
    'All those places you can’t stop thinking about.': 'وہ تمام مقامات جو آپ کے ذہن میں رہتے ہیں۔',
    'Your details': 'آپ کی تفصیلات', 'PROFILE & DOCUMENTS': 'پروفائل اور دستاویزات',
    'Keep your traveller information up to date for a smoother trip.': 'آسان سفر کے لیے اپنی مسافر معلومات تازہ رکھیں۔',
    'We’re here to help': 'ہم مدد کے لیے موجود ہیں', SUPPORT: 'مدد',
    'Send a note to our team and we’ll get back to you.': 'ہماری ٹیم کو پیغام بھیجیں، ہم آپ سے رابطہ کریں گے۔',
    'Let’s talk somewhere': 'آئیے سفر کے بارے میں بات کریں', 'Your trip, your way': 'آپ کا سفر، آپ کے انداز میں',
    'Share a few details and our travel team will put together a thoughtful plan.': 'چند تفصیلات بتائیں، ہماری ٹیم آپ کے لیے ایک بہترین منصوبہ بنائے گی۔',
    'WE’RE ALL EARS': 'ہم آپ کی بات سن رہے ہیں', 'MADE AROUND YOU': 'آپ کے لیے بنایا گیا',
    'Search common questions': 'عام سوالات تلاش کریں',
    'How do I book a tour?': 'میں ٹور کیسے بک کر سکتا/سکتی ہوں؟',
    'Choose a journey and departure date, then send a booking request. Our travel team confirms details and availability with you before arranging payment.': 'سفر اور روانگی کی تاریخ منتخب کریں، پھر بکنگ کی درخواست بھیجیں۔ ادائیگی کا انتظام کرنے سے پہلے ہماری ٹیم تفصیلات اور دستیابی کی تصدیق کرے گی۔',
    'Can you customise a trip?': 'کیا آپ سفر کو میری پسند کے مطابق ترتیب دے سکتے ہیں؟',
    'Absolutely. Tell us where you want to go, your timing and what matters to you. We’ll put together a plan around your needs.': 'بالکل۔ ہمیں اپنی منزل، وقت اور ترجیحات بتائیں۔ ہم آپ کی ضروریات کے مطابق منصوبہ بنائیں گے۔',
    'What payment methods can I use?': 'میں ادائیگی کے کون سے طریقے استعمال کر سکتا/سکتی ہوں؟',
    'Payment is arranged directly with your travel advisor after your booking is confirmed. Card details are never collected on this site.': 'بکنگ کی تصدیق کے بعد ادائیگی کا انتظام براہِ راست آپ کے سفری مشیر کے ساتھ ہوگا۔ اس ویب سائٹ پر کارڈ کی تفصیلات کبھی جمع نہیں کی جاتیں۔',
    'Do you help with visas?': 'کیا آپ ویزا کے معاملے میں مدد کرتے ہیں؟',
    'We can guide you through the document checklist and connect you with visa assistance where available. Entry rules can change.': 'ہم دستاویزات کی فہرست کے بارے میں رہنمائی اور دستیاب ہونے پر ویزا معاونت فراہم کر سکتے ہیں۔ داخلے کے قوانین تبدیل ہو سکتے ہیں۔',
    'What if I need to cancel?': 'اگر مجھے منسوخ کرنا پڑے تو کیا ہوگا؟',
    'Please contact our team as soon as possible. The applicable terms depend on the tour and how close it is to departure.': 'براہ کرم جلد از جلد ہماری ٹیم سے رابطہ کریں۔ لاگو شرائط ٹور اور روانگی میں باقی وقت پر منحصر ہیں۔',
    'No questions match that search.': 'اس تلاش سے کوئی سوال نہیں ملا۔',
    'A LITTLE ABOUT US': 'ہمارے بارے میں', 'We believe the world feels smaller when you travel well.': 'ہمارا یقین ہے کہ اچھا سفر دنیا کو قریب لے آتا ہے۔',
    'Safarnama means travelogue — the stories we gather, the people we meet and the places that stay with us. We’re a Pakistan-based team creating thoughtful journeys for curious travellers.': 'سفرنامہ کا مطلب سفر کی ڈائری ہے — وہ کہانیاں جو ہم جمع کرتے ہیں، وہ لوگ جن سے ملتے ہیں اور وہ مقامات جو یاد رہ جاتے ہیں۔ ہم پاکستان میں قائم ٹیم ہیں اور متجسس مسافروں کے لیے بامقصد سفر ترتیب دیتے ہیں۔',
    'From the first conversation to the last goodbye, we look after the details so you can be right where you are.': 'پہلی گفتگو سے آخری الوداع تک ہم تفصیلات کا خیال رکھتے ہیں تاکہ آپ اپنے سفر سے پوری طرح لطف اندوز ہوں۔',
    'Let’s plan something': 'آئیے کچھ منصوبہ بنائیں', 'Care comes first': 'سب سے پہلے خیال', 'Good hospitality should feel like a friend who knows the way.': 'اچھی مہمان نوازی ایسے ہونی چاہیے جیسے راستہ جاننے والا دوست۔',
    'Local makes it real': 'مقامی تجربہ سفر کو حقیقی بناتا ہے', 'We go beyond the obvious and listen to people who call a place home.': 'ہم عام مقامات سے آگے بڑھتے ہیں اور وہاں کے مقامی لوگوں کی بات سنتے ہیں۔',
    'Travel at your pace': 'اپنی رفتار سے سفر کریں', 'Room for a slow morning, a long lunch and a happy detour.': 'پرسکون صبح، طویل دوپہر کے کھانے اور خوشگوار راستے کے لیے وقت۔',
    'ISLAMABAD · HEAD OFFICE': 'اسلام آباد · مرکزی دفتر', 'Blue Area, Islamabad': 'بلیو ایریا، اسلام آباد',
    'LAHORE': 'لاہور', 'Gulberg III, Lahore': 'گلبرگ III، لاہور', 'KARACHI': 'کراچی', 'Clifton Block 5, Karachi': 'کلفٹن بلاک 5، کراچی',
    'Booking with Safarnama': 'سفرنامہ کے ساتھ بکنگ', 'Information we collect': 'وہ معلومات جو ہم جمع کرتے ہیں',
    'Changes and cancellations': 'تبدیلیاں اور منسوخی', 'Travel information': 'سفر کی معلومات',
    'We want you to know what to expect before you travel. The details of each journey, including inclusions, dates, pricing and applicable terms, are confirmed with you before a booking is finalised.': 'ہم چاہتے ہیں کہ سفر سے پہلے آپ کو تمام معلومات معلوم ہوں۔ ہر سفر کی سہولتیں، تاریخیں، قیمت اور شرائط بکنگ حتمی ہونے سے پہلے آپ کے ساتھ تصدیق کی جاتی ہیں۔',
    'Clear information, thoughtful service': 'واضح معلومات، توجہ بھری خدمت',
    'Contact our team if you have any questions about a specific package or your personal information. We will explain relevant details in plain language and help you make an informed decision.': 'کسی پیکج یا ذاتی معلومات کے بارے میں سوال ہو تو ہماری ٹیم سے رابطہ کریں۔ ہم تفصیلات آسان زبان میں سمجھائیں گے تاکہ آپ باخبر فیصلہ کر سکیں۔',
    'Personal information and your choices': 'ذاتی معلومات اور آپ کے اختیارات',
    'We use the details you provide to respond to enquiries, organise travel and provide customer support. We do not collect payment-card details on this website. You can contact us to request an update to your information.': 'آپ کی فراہم کردہ تفصیلات کو سوالات کے جواب، سفر کے انتظام اور صارف معاونت کے لیے استعمال کیا جاتا ہے۔ ہم اس ویب سائٹ پر ادائیگی کارڈ کی تفصیلات جمع نہیں کرتے۔ اپنی معلومات میں تبدیلی کے لیے ہم سے رابطہ کریں۔',
    'Changes to this information': 'اس معلومات میں تبدیلیاں',
    'Travel requirements and business policies may change. The specific terms shared with you for a confirmed booking will apply to that journey.': 'سفر کے تقاضے اور کاروباری پالیسیاں تبدیل ہو سکتی ہیں۔ تصدیق شدہ بکنگ کے لیے آپ کو دی گئی مخصوص شرائط اسی سفر پر لاگو ہوں گی۔',
    'Questions? Talk to our team': 'سوال ہیں؟ ہماری ٹیم سے بات کریں',
    'Reset your password': 'اپنا پاس ورڈ دوبارہ ترتیب دیں', 'Send reset link': 'ری سیٹ لنک بھیجیں',
    'If an account exists for this email, reset instructions will be sent.': 'اگر اس ای میل سے اکاؤنٹ موجود ہے تو پاس ورڈ ری سیٹ کرنے کی ہدایات بھیج دی جائیں گی۔',
    'Visa and entry rules change frequently. This information is a starting point only and is not legal advice. Always confirm current requirements with the relevant embassy before booking.': 'ویزا اور داخلے کے قوانین اکثر تبدیل ہوتے ہیں۔ یہ معلومات صرف ابتدائی رہنمائی ہیں، قانونی مشورہ نہیں۔ بکنگ سے پہلے متعلقہ سفارت خانے سے موجودہ تقاضوں کی تصدیق کریں۔',
    Destination: 'منزل', 'General guidance': 'عمومی رہنمائی', 'Common documents': 'عام دستاویزات',
    'Passport, photo, application details': 'پاسپورٹ، تصویر، درخواست کی تفصیلات', 'Visa required': 'ویزا درکار ہے',
    'Passport, photo, confirmed travel details': 'پاسپورٹ، تصویر، تصدیق شدہ سفری تفصیلات',
    'Check current entry rules': 'موجودہ داخلے کے قوانین دیکھیں', 'Passport, return ticket, accommodation': 'پاسپورٹ، واپسی کا ٹکٹ، رہائش',
    'Schengen visa': 'شینگن ویزا', 'Passport, application, itinerary, supporting documents': 'پاسپورٹ، درخواست، سفری منصوبہ، معاون دستاویزات',
    'Ask for visa assistance': 'ویزا معاونت کے لیے پوچھیں',
    'A first-timer’s guide to Hunza': 'ہنزہ کے پہلے سفر کے لیے رہنما',
    'Slow mornings, mountain roads and the little things to know before you go.': 'پرسکون صبحیں، پہاڑی راستے اور روانگی سے پہلے جاننے کی چند باتیں۔',
    'The best of Istanbul, one neighbourhood at a time': 'استنبول کی بہترین جھلک، ایک محلے کے بعد دوسرا',
    'A city of layers, where the best plan is often to wander.': 'تہذیبوں کی تہوں سے بنا شہر، جہاں بہترین منصوبہ اکثر بے مقصد گھومنا ہوتا ہے۔',
    'Packing light for a week away': 'ایک ہفتے کے سفر کے لیے ہلکا سامان',
    'A thoughtful packing list that leaves room for the things you bring home.': 'سوچی سمجھی سامان کی فہرست، تاکہ واپسی پر لائی گئی چیزوں کے لیے جگہ رہے۔',
    'NORTH PAKISTAN · 6 MIN READ': 'شمالی پاکستان · 6 منٹ مطالعہ', 'TÜRKIYE · 5 MIN READ': 'ترکیہ · 5 منٹ مطالعہ', 'TRAVEL NOTES · 4 MIN READ': 'سفری نوٹس · 4 منٹ مطالعہ',
    'Read the story': 'کہانی پڑھیں', 'Based on traveller feedback': 'مسافروں کی آرا پر مبنی',
    'Maldives honeymoon': 'مالدیپ میں ہنی مون',
    'Smooth payments in instalments and a very responsive team on WhatsApp.': 'اقساط میں آسان ادائیگی اور WhatsApp پر فوری جواب دینے والی ٹیم۔',
    'Hunza & Skardu': 'ہنزہ اور اسکردو',
    'Great value, comfortable hotels and a guide who knew every road and story.': 'بہترین قیمت، آرام دہ ہوٹل اور ہر راستے اور کہانی سے واقف گائیڈ۔',
    'A good day on the road': 'سفر کا ایک خوبصورت دن', 'FIELD NOTES · 6 MIN READ': 'سفرنامے کے نوٹس · 6 منٹ مطالعہ',
    'A few things we learned along the way — and hope you find useful.': 'سفر کے دوران سیکھی گئی چند باتیں، جو آپ کے لیے بھی مفید ہوں گی۔',
    'WORDS FROM THE SAFARNAMA TEAM · OCTOBER 2026': 'سفرنامہ ٹیم کی تحریر · اکتوبر 2026',
    'Take the scenic route. Then take your time.': 'خوبصورت راستہ اختیار کریں، پھر سکون سے وقت گزاریں۔',
    'There is a particular kind of quiet that finds you in the mountains. It comes somewhere after the last turn in the road, when the valley opens up and the day suddenly feels wider.': 'پہاڑوں میں ایک خاص قسم کا سکون ملتا ہے۔ یہ سڑک کے آخری موڑ کے بعد آتا ہے، جب وادی کھلتی ہے اور دن اچانک وسیع محسوس ہوتا ہے۔',
    'Our favourite journeys leave space for those moments. Ask your guide about the place they grew up. Stop when the light catches the hillside. Make room for a cup of chai that turns into a conversation.': 'ہمارے پسندیدہ سفر ایسے لمحوں کے لیے جگہ چھوڑتے ہیں۔ اپنے گائیڈ سے اس کے آبائی علاقے کے بارے میں پوچھیں۔ ڈھلوان پر روشنی پڑے تو رک جائیں۔ چائے کے اس کپ کے لیے وقت نکالیں جو گفتگو میں بدل جائے۔',
    'The places that stay with us are usually the ones where we stopped rushing.': 'جو مقامات ہمیں یاد رہتے ہیں، عموماً وہی ہوتے ہیں جہاں ہم نے جلدی کرنا چھوڑ دیا۔',
    'Before you set off': 'روانگی سے پہلے',
    'Pack layers, bring comfortable shoes and let someone know your travel plans. The best advice is often simple: ask questions, be curious and remember that a little flexibility goes a long way.': 'موسم کے مطابق کپڑے اور آرام دہ جوتے ساتھ رکھیں اور کسی کو اپنے سفری منصوبے سے آگاہ کریں۔ بہترین مشورہ سادہ ہوتا ہے: سوال کریں، تجسس رکھیں اور یاد رکھیں کہ تھوڑی لچک بہت کام آتی ہے۔',
    'Find your own journey': 'اپنا سفر تلاش کریں', 'A little off the map': 'نقشے سے ذرا ہٹ کر',
    '404 · WRONG TURN': '404 · غلط موڑ', 'We can’t find that page, but we can help you find somewhere wonderful.': 'ہمیں یہ صفحہ نہیں ملا، لیکن ہم آپ کو کوئی خوبصورت منزل ڈھونڈنے میں مدد دے سکتے ہیں۔',
    'Back to the beginning': 'واپس آغاز پر', 'Explore all journeys': 'تمام سفر دیکھیں',
    'LOVE SHOWING PEOPLE AROUND?': 'کیا لوگوں کو جگہیں دکھانا پسند ہے؟', 'Come travel with us as a guide.': 'ہمارے ساتھ بطور گائیڈ سفر کریں۔',
    'Get in touch': 'رابطہ کریں', 'Travel photograph': 'سفری تصویر', 'Your request is with us': 'آپ کی درخواست ہمیں موصول ہو گئی ہے',
    'BOOKING RECEIVED': 'بکنگ موصول ہو گئی', 'Thanks for starting your journey with Safarnama. Our team will be in touch to confirm the details.': 'سفرنامہ کے ساتھ سفر شروع کرنے کا شکریہ۔ تفصیلات کی تصدیق کے لیے ہماری ٹیم آپ سے رابطہ کرے گی۔',
    'travel notes': 'سفری نوٹس',
    Continue: 'جاری رکھیں', 'Let’s get you going': 'آئیے آپ کا سفر شروع کریں', 'A FEW EASY STEPS': 'چند آسان مراحل',
    'Our team will confirm availability and share payment instructions.': 'ہماری ٹیم دستیابی کی تصدیق کرکے ادائیگی کی ہدایات دے گی۔',
    Türkiye: 'ترکیہ', 'United Arab Emirates': 'متحدہ عرب امارات', Azerbaijan: 'آذربائیجان',
    'e-Visa / visa options': 'ای ویزا / ویزا کے اختیارات', 'e-Visa': 'ای ویزا',
    DISCOVER: 'دریافت کریں', 'A place to slow down, look around, and find your own way into the story.': 'ایک ایسی جگہ جہاں آپ سکون سے گھومیں اور اپنی کہانی خود دریافت کریں۔',
    'BEST TIME': 'بہترین وقت', 'April – October': 'اپریل تا اکتوبر', LANGUAGE: 'زبان',
    'Local language & English': 'مقامی زبان اور انگریزی', 'TRIP STYLE': 'سفر کا انداز',
    'Easy-going exploration': 'پرسکون سیاحت', FROM: 'ابتدائی قیمت', 'Why': 'کیوں',
    'stays with you': 'آپ کے دل میں رہ جاتی ہے', 'The best memories rarely come from rushing. Take in the scenery, meet the people, and let the day find its own rhythm.': 'بہترین یادیں عموماً جلدی کرنے سے نہیں بنتیں۔ مناظر دیکھیں، لوگوں سے ملیں اور دن کو اپنی رفتار سے گزرنے دیں۔',
    'A PLACE TO GET LOST (A LITTLE)': 'اپنے راستے خود دریافت کریں',
    Language: 'زبان', Currency: 'کرنسی', 'Mobile language': 'زبان منتخب کریں', 'Mobile currency': 'کرنسی منتخب کریں',
    'Open menu': 'مینو کھولیں', 'Close menu': 'مینو بند کریں',
    'Your request is saved.': 'آپ کی درخواست محفوظ ہو گئی ہے۔',
    'Thank you. Your reference is': 'شکریہ۔ آپ کا حوالہ ہے',
    'Confirmation email and WhatsApp message sent.': 'تصدیقی ای میل اور WhatsApp پیغام بھیج دیا گیا ہے۔',
    'Confirmation email sent.': 'تصدیقی ای میل بھیج دی گئی ہے۔',
    'WhatsApp confirmation sent; email delivery is not configured.': 'WhatsApp پر تصدیق بھیج دی گئی ہے؛ ای میل کی ترسیل ترتیب نہیں دی گئی۔',
    'Your request is saved; notification setup or delivery needs attention, and our team will follow up.': 'آپ کی درخواست محفوظ ہے؛ اطلاعات کی ترتیب یا ترسیل میں مسئلہ ہے، ہماری ٹیم آپ سے رابطہ کرے گی۔',
    'Find your way around': 'اپنے گرد و پیش کو دریافت کریں', 'LET’S MAKE A PLAN': 'آئیے منصوبہ بنائیں',
    'Want a trip made around you?': 'کیا آپ اپنی پسند کا سفر چاہتے ہیں؟',
  },
  Arabic: {
    Explore: 'اكتشف', 'Tour Guide': 'مرشد سياحي', Blog: 'المدونة', 'About Us': 'من نحن', 'Contact Us': 'اتصل بنا',
    'Learn More': 'اعرف المزيد', 'Sign in': 'تسجيل الدخول', 'Book a Tour Plan': 'خطط لرحلتك',
    Support: 'الدعم', Information: 'معلومات', 'Come say hello': 'تواصل معنا', 'Get seasonal deals': 'أفكار وعروض موسمية',
    'Your email address': 'بريدك الإلكتروني', Subscribe: 'اشترك', Home: 'الرئيسية',
    Destinations: 'الوجهات', 'Tour packages': 'الباقات السياحية', 'Our guides': 'مرشدونا', 'Plan a trip': 'خطط لرحلة',
    'Frequently asked questions': 'الأسئلة الشائعة', 'Visa information': 'معلومات التأشيرة', Reviews: 'آراء المسافرين', 'Photo gallery': 'معرض الصور',
    'About Safarnama': 'عن سفرنامه', 'Contact us': 'اتصل بنا', 'Terms & conditions': 'الشروط والأحكام', 'Privacy policy': 'سياسة الخصوصية', 'Refund policy': 'سياسة الاسترداد',
    'Licensed tour operator arranging international and domestic journeys with the warmth of Pakistani hospitality.': 'منظّم رحلات مرخّص يرتب رحلات محلية ودولية بروح الضيافة الباكستانية.',
    'Thoughtful trip ideas, occasional offers. No noise.': 'أفكار سفر مميزة وعروض بين الحين والآخر، بلا رسائل مزعجة.',
    'You are on the list. Look out for our next trip.': 'تمت إضافتك إلى القائمة. ترقّب رحلتنا القادمة.',
    'Newsletter service is unavailable right now. Please try again later.': 'خدمة النشرة البريدية غير متاحة حاليًا. يُرجى المحاولة لاحقًا.',
    'A little farther. A lot more wonder.': 'مسافة أبعد بقليل، وعجائب أكثر بكثير.', 'The Home of Hospitality': 'موطن الضيافة',
    'Curated journeys, made personal': 'رحلات مختارة لتناسبك', 'Where to?': 'إلى أين؟', 'Choose a destination': 'اختر وجهة',
    'When?': 'متى؟', '2 travellers': 'مسافران', '1 traveller': 'مسافر واحد', '3 travellers': '3 مسافرين', '4+ travellers': '4 مسافرين أو أكثر',
    'Search trips': 'ابحث عن رحلات', 'FIND YOUR SOMEWHERE': 'اعثر على وجهتك', 'Places that stay with you': 'أماكن تبقى في ذاكرتك',
    'From the stillness of the north to cities that never stop surprising.': 'من هدوء الشمال إلى مدن لا تكف عن إدهاشنا.',
    'Explore all places': 'اكتشف جميع الوجهات', 'THE GOOD PART STARTS HERE': 'هنا تبدأ أجمل اللحظات',
    'Small details make a big difference. Every itinerary is designed with care.': 'التفاصيل الصغيرة تصنع فرقًا كبيرًا. نصمم كل برنامج بعناية.',
    'All our journeys': 'جميع رحلاتنا', 'THE SAFARNAMA WAY': 'أسلوب سفرنامه', 'Travel well.': 'سافر براحة.',
    'Feel at home.': 'واشعر وكأنك في بيتك.', "Good trips don't happen by accident. They're made by people who care about all the little things.": 'الرحلات الرائعة لا تحدث صدفة، بل يصنعها أشخاص يهتمون بكل التفاصيل الصغيرة.',
    'Why travel with us': 'لماذا تسافر معنا؟', 'Thoughtfully planned': 'مخطط لها بعناية',
    'Every detail considered, every step of the way.': 'نهتم بكل تفصيل في كل خطوة.', 'People make the place': 'الناس هم سر المكان',
    'Local guides who become your favourite part.': 'مرشدون محليون يصبحون أجمل ما في رحلتك.', 'Room to roam': 'مساحة للاستكشاف',
    'Flexible journeys, never just a checklist.': 'رحلات مرنة وليست مجرد قائمة مهام.', 'EASY AS IT SHOULD BE': 'سهولة كما ينبغي',
    'From daydream to departure': 'من الحلم إلى الانطلاق', 'Find your somewhere': 'اعثر على وجهتك',
    'Browse trips that feel like you.': 'تصفح رحلات تناسبك.', 'Make it yours': 'اجعلها رحلتك',
    'Tell us what matters and we’ll tailor the details.': 'أخبرنا بما يهمك وسنرتب التفاصيل وفقًا لذلك.',
    'Leave the rest to us': 'اترك الباقي علينا', 'From the first hello to the journey home.': 'من أول لقاء حتى العودة إلى الوطن.',
    'KIND WORDS, REAL JOURNEYS': 'كلمات طيبة ورحلات حقيقية', 'More traveller stories': 'المزيد من حكايات المسافرين',
    'A NOTE FROM THE ROAD': 'رسالة من الطريق', 'Your next favourite place': 'وجهتك المفضلة القادمة',
    'is out there.': 'بانتظارك.', 'Let’s plan it': 'لنخطط لها',
    EXPLORE: 'اكتشف', SWITZERLAND: 'سويسرا', 'Travel month': 'شهر السفر', 'Number of travellers': 'عدد المسافرين',
    From: 'ابتداءً من', View: 'عرض', ' / person': ' / للشخص',
    'LOCAL FAVOURITE': 'مفضلة محلية', 'MADE FOR TWO': 'لشخصين', 'CURATED ESCAPE': 'رحلة مختارة',
    'Add to wishlist': 'أضف إلى قائمة الأمنيات', 'Remove from wishlist': 'أزل من قائمة الأمنيات',
    '8 days · 7 nights': '8 أيام · 7 ليالٍ', '7 days · 6 nights': '7 أيام · 6 ليالٍ', '5 days · 4 nights': '5 أيام · 4 ليالٍ',
    '6 days · 5 nights': '6 أيام · 5 ليالٍ', '4 days · 3 nights': '4 أيام · 3 ليالٍ',
    'Switzerland: Lucerne, Interlaken & Zurich': 'سويسرا: لوسيرن وإنترلاكن وزيورخ',
    'Turkey: Istanbul & Cappadocia': 'تركيا: إسطنبول وكابادوكيا',
    'Dubai: City & Desert Experience': 'دبي: تجربة المدينة والصحراء',
    'Thailand: Bangkok & Phuket': 'تايلاند: بانكوك وفوكيت',
    'Malaysia: Kuala Lumpur & Langkawi': 'ماليزيا: كوالالمبور ولانكاوي',
    'Azerbaijan: Baku & Gabala': 'أذربيجان: باكو وغابالا',
    'Maldives: Resort Escape': 'المالديف: إقامة في منتجع',
    'Hunza & Skardu Explorer': 'استكشف هونزا وسكاردو',
    'Swat, Kalam & Malam Jabba': 'سوات وكالام ومالام جابا',
    Switzerland: 'سويسرا', Europe: 'أوروبا', 'Hunza Valley': 'وادي هونزا', Pakistan: 'باكستان', Istanbul: 'إسطنبول',
    Turkey: 'تركيا', Dubai: 'دبي', UAE: 'الإمارات', Maldives: 'المالديف', 'Indian Ocean': 'المحيط الهندي',
    Langkawi: 'لانكاوي', Malaysia: 'ماليزيا', International: 'دولي', Domestic: 'محلي', Honeymoon: 'شهر العسل',
    'Plan your trip': 'خطط لرحلتك', 'Payment method': 'طريقة الدفع', 'Payment status': 'حالة الدفع',
    Reference: 'الرقم المرجعي', Traveller: 'المسافر', 'Sign in to view your account': 'سجّل الدخول لعرض حسابك',
    'Sign in to manage your details': 'سجّل الدخول لإدارة بياناتك', 'Loading your profile…': 'جارٍ تحميل ملفك الشخصي…',
    'Full name': 'الاسم الكامل', Address: 'العنوان', 'Your profile details have been saved.': 'تم حفظ بيانات ملفك الشخصي.',
    'Save changes': 'حفظ التغييرات', 'Your next favourite is out there': 'وجهتك المفضلة القادمة بانتظارك',
    'Save journeys you love and they’ll find their way here.': 'احفظ الرحلات التي تعجبك لتظهر هنا.',
    'Explore journeys': 'اكتشف الرحلات', 'Your journey starts here': 'رحلتك تبدأ هنا',
    'There are no bookings yet. Find a place that feels like you.': 'لا توجد حجوزات بعد. ابحث عن وجهة تناسبك.',
    'Browse journeys': 'تصفح الرحلات', 'YOUR NEXT JOURNEY': 'رحلتك القادمة',
    'Somewhere wonderful is waiting.': 'هناك مكان رائع بانتظارك.',
    'Start exploring a little closer to your next adventure.': 'ابدأ باكتشاف وجهة مغامرتك القادمة.',
    'Find your next trip': 'اعثر على رحلتك القادمة', 'Booking requests': 'طلبات الحجز', 'Saved journeys': 'الرحلات المحفوظة',
    'TRAVEL, THOUGHTFULLY': 'سافر بعناية',
    'All journeys': 'كل الرحلات', journeys: 'رحلات', 'Find a trip or destination': 'ابحث عن رحلة أو وجهة',
    'No journeys found just yet': 'لم نعثر على رحلات بعد', 'Try a different search, or tell us what you’re looking for.': 'جرّب بحثًا مختلفًا أو أخبرنا عمّا تبحث عنه.',
    'Plan a custom trip': 'خطّط لرحلة مخصصة', 'NOT QUITE FOUND IT?': 'لم تجد ما تبحث عنه؟',
    'Tell us what you have in mind.': 'أخبرنا بما تفكر فيه.', 'Plan your own trip': 'خطّط لرحلتك',
    'A GOOD WAY TO GET AWAY': 'طريقة جميلة للسفر', 'More than a place on the map.': 'أكثر من مكان على الخريطة.',
    'Thoughtfully paced days, comfortable stays, local hosts and plenty of room to make it your own. Our team is with you from your first question to the journey home.': 'أيام بإيقاع مدروس، وإقامات مريحة، ومضيفون محليون، ومساحة واسعة لتصميم رحلتك كما تحب. يرافقك فريقنا من سؤالك الأول حتى عودتك إلى المنزل.',
    'Small-group friendly': 'مناسب للمجموعات الصغيرة', 'Local guides': 'مرشدون محليون', 'Visa guidance': 'إرشادات التأشيرة', 'Halal-friendly options': 'خيارات مناسبة للطعام الحلال',
    'YOUR JOURNEY STARTS HERE': 'تبدأ رحلتك هنا', 'Choose a departure': 'اختر موعد المغادرة',
    adults: 'بالغون', 'Estimated total': 'الإجمالي التقديري', 'Start booking': 'ابدأ الحجز',
    'Ask us on WhatsApp': 'تواصل معنا عبر واتساب', 'A LITTLE SNEAK PEEK': 'لمحة صغيرة عن الرحلة',
    'A considered escape with the details taken care of.': 'رحلة مدروسة نهتم فيها بكل التفاصيل.',
    'Your trip': 'رحلتك', 'Add-ons': 'إضافات', Review: 'مراجعة', Payment: 'الدفع',
    'Your next chapter begins': 'يبدأ فصل جديد من رحلتك', Booking: 'الحجز', 'per person': 'للفرد',
    'I agree to receive booking updates on WhatsApp (optional).': 'أوافق على تلقي تحديثات الحجز عبر واتساب (اختياري).',
    'Remove one traveller': 'أزل مسافرًا واحدًا', 'Add one traveller': 'أضف مسافرًا واحدًا',
    'exact pricing confirmed by our team.': 'سيؤكد فريقنا السعر النهائي.',
    'I agree to the': 'أوافق على', and: 'و',
    'Office 12, 2nd Floor, Business Plaza': 'المكتب 12، الطابق الثاني، مجمع الأعمال',
    'Blue Area, Islamabad, Pakistan': 'المنطقة الزرقاء، إسلام آباد، باكستان',
    'Monday – Saturday · 10:00–19:00 PKT': 'من الاثنين إلى السبت · 10:00–19:00 بتوقيت باكستان',
    'Chat with us on WhatsApp': 'تواصل معنا عبر واتساب',
    'Everything was arranged perfectly, from visa to halal meals. Our guide made the trip special for the kids.': 'تم ترتيب كل شيء على أكمل وجه، من التأشيرة إلى الوجبات الحلال. جعل مرشدنا الرحلة مميزة للأطفال.',
    'Turkey, 7 days': 'تركيا، 7 أيام',
    'Days with room to breathe': 'أيام تمنحك مساحة للاسترخاء', 'A sample itinerary — your final day-by-day plan is tailored to your departure.': 'هذا برنامج نموذجي — ستُصمّم خطتك اليومية النهائية وفق موعد مغادرتك.',
    DAY: 'اليوم', 'Arrive & settle in': 'الوصول والاستقرار', 'Take the scenic route': 'اسلك الطريق ذي المناظر الخلابة',
    'A day to explore': 'يوم للاستكشاف', 'Local flavours & little finds': 'نكهات محلية واكتشافات صغيرة', 'The long way home': 'الطريق الأطول إلى المنزل',
    'A gentle start, a warm welcome from your local host, and time to discover the neighbourhood at your own pace. Breakfast included.': 'بداية هادئة، وترحيب دافئ من مضيفك المحلي، ووقت لاستكشاف الحي على راحتك. يشمل الإفطار.',
    'YOU MIGHT ALSO LOVE': 'قد تعجبك أيضًا', 'A few more places to go': 'المزيد من الأماكن لزيارتها',
    'Your trip details': 'تفاصيل رحلتك', 'Let’s get the basics in place.': 'لنبدأ بالتفاصيل الأساسية.',
    'Departure date': 'تاريخ المغادرة', '4 travellers': '4 مسافرين',
    'Estimated from': 'السعر التقديري يبدأ من',
    'Who’s coming along?': 'من سينضم إليك؟',
    'Just the lead traveller for now. We’ll collect passport details securely later.': 'نحتاج الآن إلى بيانات المسافر الرئيسي فقط. سنجمع بيانات جواز السفر لاحقًا وبأمان.',
    'Full name as on passport': 'الاسم الكامل كما في جواز السفر', 'Your full name': 'اسمك الكامل',
    'Make it extra special': 'اجعل الرحلة مميزة أكثر', 'Choose anything you’d like us to include. No payment is taken here.': 'اختر أي خدمات إضافية ترغب بها. لن يتم تحصيل أي مبلغ هنا.',
    'Visa assistance': 'المساعدة في التأشيرة', 'Travel insurance': 'تأمين السفر', 'Airport pickup': 'الاستقبال من المطار', 'Room upgrade': 'ترقية الغرفة',
    Recommended: 'موصى به', 'Everything look right?': 'هل تبدو التفاصيل صحيحة؟',
    'Our team will confirm availability, final rates and details with you before payment.': 'سيؤكد فريقنا التوافر والأسعار النهائية والتفاصيل معك قبل الدفع.',
    Journey: 'الرحلة', Duration: 'المدة', 'From / person': 'يبدأ السعر للفرد من', 'booking terms': 'شروط الحجز',
    'privacy policy': 'سياسة الخصوصية',
    'This is a booking request — payment will be arranged securely with our team.': 'هذا طلب حجز — سيُرتب فريقنا الدفع بأمان.',
    'Thanks for choosing Safarnama.': 'شكرًا لاختيارك سفرنامه.', 'View my bookings': 'عرض حجوزاتي',
    'Create your account': 'إنشاء حسابك', 'Sign in to your account': 'تسجيل الدخول إلى حسابك',
    'Your saved places and bookings, all in one place.': 'أماكنك المحفوظة وحجوزاتك، كلها في مكان واحد.', 'Good to have you back.': 'سعداء بعودتك.',
    Password: 'كلمة المرور', 'Create account': 'إنشاء حساب', 'Already travelling with us?': 'هل تسافر معنا بالفعل؟',
    'New to Safarnama?': 'جديد على سفرنامه؟', 'Create an account': 'أنشئ حسابًا', 'Forgot your password?': 'هل نسيت كلمة المرور؟',
    'Forgot your password': 'نسيت كلمة المرور',
    'YOUR KIND OF TRIP': 'رحلتك كما تحبها', 'A REAL PERSON WILL REPLY': 'سيرد عليك أحد أعضاء فريقنا',
    'We’ll make it feel like yours.': 'سنصممها لتناسبك تمامًا.', 'Tell us what’s on your mind.': 'أخبرنا بما تفكر فيه.',
    'Share what you know so far. We’ll take it from there, no pressure and no cookie-cutter plans.': 'أخبرنا بما تعرفه حتى الآن، وسنتولى الباقي دون ضغط أو خطط نمطية.',
    'Questions, ideas, a place you can’t stop thinking about — we’re listening.': 'أسئلة أو أفكار أو مكان يشغل بالك — نحن نستمع إليك.',
    'A travel advisor replies within 24 hours': 'سيرد مستشار سفر خلال 24 ساعة', 'No obligation, just a helpful conversation': 'لا التزام، مجرد محادثة مفيدة',
    'Where would you like to go?': 'إلى أين ترغب في السفر؟', 'Destination(s)': 'الوجهة أو الوجهات', 'When are you thinking?': 'متى تخطط للسفر؟',
    'How long?': 'مدة الرحلة', 'Not sure yet': 'لم أحدد بعد', 'Long weekend': 'عطلة نهاية أسبوع طويلة', 'About a week': 'نحو أسبوع', 'Two weeks or more': 'أسبوعان أو أكثر',
    'Who’s coming?': 'من سيرافقك؟', Travellers: 'المسافرون', 'Anything we should know?': 'هل هناك ما ينبغي أن نعرفه؟',
    '2 adults': 'بالغان', '1 adult': 'بالغ واحد', '2 adults, 1 child': 'بالغان وطفل واحد', 'Family of four': 'عائلة من أربعة أفراد', 'Group of friends': 'مجموعة أصدقاء',
    'Hunza, Istanbul, somewhere new…': 'هونزا، إسطنبول، أو مكان جديد…', 'Children’s ages, accessibility needs, pace of travel…': 'أعمار الأطفال، احتياجات الوصول، وتيرة السفر…',
    'What does a great trip look like?': 'كيف تتصور الرحلة المثالية؟', 'Approximate budget': 'الميزانية التقريبية', 'Stay style': 'أسلوب الإقامة',
    'Help me work it out': 'أحتاج إلى المساعدة', 'Comfortable & welcoming': 'مريحة ومرحّبة', 'Simple and local': 'بسيطة ومحلية', 'A little extra special': 'مميزة قليلًا',
    Interests: 'الاهتمامات', 'Food, nature, culture, a little bit of everything…': 'الطعام والطبيعة والثقافة أو قليل من كل شيء…', 'Halal meal options matter to me': 'تتوفر خيارات طعام حلال مهمة بالنسبة لي',
    'Where can we reach you?': 'كيف يمكننا التواصل معك؟', 'Send us a note': 'أرسل لنا رسالة', 'Your name': 'اسمك',
    'Email address': 'البريد الإلكتروني', 'Phone number': 'رقم الهاتف', 'Destination you’re interested in': 'الوجهة التي تهمك', Optional: 'اختياري', 'Your message': 'رسالتك',
    'I agree to receive updates about this request on WhatsApp (optional).': 'أوافق على تلقي تحديثات بشأن هذا الطلب عبر واتساب (اختياري).',
    'Next step': 'الخطوة التالية', Back: 'رجوع', 'Send my request': 'أرسل طلبي',
    'Arrange with travel advisor': 'التنسيق مع مستشار السفر', 'Bank transfer': 'تحويل بنكي', JazzCash: 'جاز كاش', Easypaisa: 'إيزي بايسا',
    'Choose how to pay': 'اختر طريقة الدفع', 'Preferred payment method': 'طريقة الدفع المفضلة',
    'Payment is manual; no monthly payment service is used.': 'يتم الدفع يدويًا دون استخدام خدمة دفع شهرية.',
    'Payment options are unavailable. Please try again later.': 'خيارات الدفع غير متاحة. يُرجى المحاولة لاحقًا.',
    'Only transfer after our advisor confirms your trip. Add the transaction reference if you have already paid.': 'لا تحوّل المبلغ إلا بعد تأكيد الرحلة من مستشارنا. أضف رقم العملية إذا كنت قد دفعت بالفعل.',
    'Request this booking': 'أرسل طلب الحجز',
    'Transaction reference (optional)': 'رقم العملية (اختياري)', Bank: 'البنك', 'Account name': 'اسم الحساب', 'Account number': 'رقم الحساب', IBAN: 'آيبان', 'JazzCash number': 'رقم جاز كاش', 'Easypaisa number': 'رقم إيزي بايسا',
    'Awaiting payment': 'بانتظار الدفع', 'Pending verification': 'بانتظار التحقق', Verified: 'تم التحقق', Rejected: 'مرفوض',
    'Payment instructions': 'تعليمات الدفع', 'We’ll take it from here.': 'سنتولى الأمر من هنا.', 'Your reference:': 'رقمك المرجعي:',
    'This is a request confirmation, not a payment receipt. Our travel advisor will follow up with availability and secure payment options.': 'هذا تأكيد للطلب وليس إيصال دفع. سيتواصل معك مستشار السفر لتأكيد التوفر وخيارات الدفع الآمنة.',
    'Go to my bookings': 'عرض حجوزاتي',
    'A world of somewhere': 'عالم من الوجهات', 'GO A LITTLE FURTHER': 'اكتشف أماكن أبعد',
    'Big landscapes, small moments, and places that make you feel something.': 'مناظر واسعة ولحظات صغيرة وأماكن تلامس مشاعرك.',
    'Journeys worth the miles': 'رحلات تستحق كل المسافة', 'OUR JOURNEYS': 'رحلاتنا',
    'Considered itineraries, good people, and just the right amount of adventure.': 'برامج مدروسة ورفقة طيبة ومغامرة بقدر مناسب.',
    'Meet your people': 'تعرّف على أهل المكان', 'THE ONES WHO KNOW': 'من يعرفون المكان حقًا',
    'Local experts, big-hearted hosts, and storytellers of the places they call home.': 'خبراء محليون ومضيفون كرماء ورواة قصص الأماكن التي يسمونها وطنًا.',
    'Notes from the road': 'ملاحظات من الطريق', 'FIELD NOTES': 'يوميات السفر',
    'Practical advice, stories worth sharing, and a little inspiration for your next trip.': 'نصائح عملية وحكايات تستحق المشاركة وإلهام لرحلتك القادمة.',
    'Travel, with heart': 'سفر بروح صادقة', 'OUR STORY': 'قصتنا',
    'We believe the best journeys bring people closer — to places, to each other, and to themselves.': 'نؤمن أن أفضل الرحلات تقرّب الناس من الأماكن ومن بعضهم ومن أنفسهم.',
    'A little more of the world': 'المزيد من العالم', 'POSTCARDS FROM OUT THERE': 'بطاقات من أماكن بعيدة',
    'A glimpse of the places, people and small moments we bring home.': 'لمحات من الأماكن والناس واللحظات الصغيرة التي نعود بها إلى الوطن.',
    'The stories they bring home': 'حكايات يعود بها المسافرون', 'TRAVELLER STORIES': 'حكايات المسافرين',
    'The best recommendation is a friend who has already been.': 'أفضل توصية تأتي من صديق زار المكان من قبل.',
    'A few good answers': 'بعض الإجابات المفيدة', 'GOOD TO KNOW': 'معلومات مهمة',
    'The practical bits, made simple. Still have a question? We’re right here.': 'المعلومات العملية بأسلوب بسيط. هل لديك سؤال آخر؟ نحن هنا.',
    'The paperwork, handled': 'نساعدك في الإجراءات', 'TRAVEL SMARTER': 'سافر بذكاء',
    'A helpful starting point for travel documents. Requirements can change — we’ll help you check.': 'نقطة بداية مفيدة لوثائق السفر. قد تتغير المتطلبات وسنساعدك على التحقق منها.',
    'Welcome back': 'مرحبًا بعودتك', 'YOUR TRAVEL SPACE': 'مساحتك للسفر',
    'Sign in to find your bookings, saved trips and personal details.': 'سجّل الدخول للاطلاع على حجوزاتك ورحلاتك المحفوظة وبياناتك.',
    'The first step is yours': 'الخطوة الأولى لك', 'JOIN US': 'انضم إلينا',
    'Create an account to keep your plans, bookings and favourite places together.': 'أنشئ حسابًا لتجمع خططك وحجوزاتك ووجهاتك المفضلة في مكان واحد.',
    'A fresh start': 'بداية جديدة', 'ACCOUNT HELP': 'مساعدة الحساب',
    'Enter the email linked to your account and we’ll send password reset instructions.': 'أدخل البريد الإلكتروني المرتبط بحسابك وسنرسل إليك تعليمات إعادة تعيين كلمة المرور.',
    'THE IMPORTANT BITS': 'معلومات مهمة',
    'Clear expectations help make every journey better.': 'التوقعات الواضحة تجعل كل رحلة أفضل.',
    'Your privacy matters': 'خصوصيتك تهمنا', 'PRIVACY POLICY': 'سياسة الخصوصية',
    'We treat your personal information with care and only use it to help with your journey.': 'نتعامل مع معلوماتك الشخصية بعناية ولا نستخدمها إلا لمساعدتك في رحلتك.',
    'Changes happen': 'قد تتغير الخطط', 'CANCELLATION & REFUNDS': 'الإلغاء واسترداد الأموال',
    'Here is how changes and cancellations are handled.': 'إليك كيفية التعامل مع التغييرات والإلغاءات.',
    'Your travel dashboard': 'لوحة سفرك', 'GOOD TO SEE YOU': 'سعداء بعودتك',
    'Your next trip, saved journeys and account details, all in one place.': 'رحلتك القادمة ورحلاتك المحفوظة وبيانات حسابك، كلها في مكان واحد.',
    'Your journeys': 'رحلاتك', BOOKINGS: 'الحجوزات',
    'Keep an eye on upcoming plans and revisit the trips you have taken.': 'تابع خططك القادمة واسترجع الرحلات التي قمت بها.',
    'Saved for later': 'محفوظة لوقت لاحق', 'YOUR WISHLIST': 'قائمة أمنياتك',
    'All those places you can’t stop thinking about.': 'كل تلك الأماكن التي لا تفارق تفكيرك.',
    'Your details': 'بياناتك', 'PROFILE & DOCUMENTS': 'الملف الشخصي والوثائق',
    'Keep your traveller information up to date for a smoother trip.': 'حدّث بيانات المسافر لتكون رحلتك أكثر سهولة.',
    'We’re here to help': 'نحن هنا لمساعدتك', SUPPORT: 'الدعم',
    'Send a note to our team and we’ll get back to you.': 'أرسل رسالة إلى فريقنا وسنعاود التواصل معك.',
    'Let’s talk somewhere': 'لنتحدث عن رحلتك', 'Your trip, your way': 'رحلتك، على طريقتك',
    'Share a few details and our travel team will put together a thoughtful plan.': 'شاركنا بعض التفاصيل وسيعد فريق السفر خطة تناسبك بعناية.',
    'WE’RE ALL EARS': 'نحن نصغي إليك', 'MADE AROUND YOU': 'مصممة خصيصًا لك',
    'Search common questions': 'ابحث في الأسئلة الشائعة',
    'How do I book a tour?': 'كيف أحجز رحلة؟',
    'Choose a journey and departure date, then send a booking request. Our travel team confirms details and availability with you before arranging payment.': 'اختر رحلة وتاريخ المغادرة، ثم أرسل طلب الحجز. يؤكد فريق السفر التفاصيل والتوافر معك قبل ترتيب الدفع.',
    'Can you customise a trip?': 'هل يمكنكم تخصيص الرحلة؟',
    'Absolutely. Tell us where you want to go, your timing and what matters to you. We’ll put together a plan around your needs.': 'بالتأكيد. أخبرنا بالوجهة والموعد وما يهمك، وسنعد خطة تناسب احتياجاتك.',
    'What payment methods can I use?': 'ما طرق الدفع المتاحة؟',
    'Payment is arranged directly with your travel advisor after your booking is confirmed. Card details are never collected on this site.': 'يُرتب الدفع مباشرة مع مستشار السفر بعد تأكيد الحجز. لا نجمع بيانات البطاقات على هذا الموقع.',
    'Do you help with visas?': 'هل تساعدون في التأشيرات؟',
    'We can guide you through the document checklist and connect you with visa assistance where available. Entry rules can change.': 'يمكننا إرشادك إلى قائمة الوثائق وربطك بخدمات المساعدة في التأشيرة عند توفرها. قد تتغير شروط الدخول.',
    'What if I need to cancel?': 'ماذا لو احتجت إلى الإلغاء؟',
    'Please contact our team as soon as possible. The applicable terms depend on the tour and how close it is to departure.': 'يرجى التواصل مع فريقنا في أقرب وقت. تعتمد الشروط المطبقة على الرحلة والمدة المتبقية قبل المغادرة.',
    'No questions match that search.': 'لا توجد أسئلة تطابق هذا البحث.',
    'A LITTLE ABOUT US': 'نبذة عنا', 'We believe the world feels smaller when you travel well.': 'نؤمن أن العالم يصبح أقرب عندما تسافر جيدًا.',
    'Safarnama means travelogue — the stories we gather, the people we meet and the places that stay with us. We’re a Pakistan-based team creating thoughtful journeys for curious travellers.': 'تعني سفرنامه سجلّ الرحلات — القصص التي نجمعها، والأشخاص الذين نلتقيهم، والأماكن التي تبقى في ذاكرتنا. نحن فريق في باكستان نصمم رحلات مدروسة للمسافرين الفضوليين.',
    'From the first conversation to the last goodbye, we look after the details so you can be right where you are.': 'من أول محادثة حتى الوداع الأخير، نهتم بالتفاصيل لتستمتع بكل لحظة من رحلتك.',
    'Let’s plan something': 'لنخطط لرحلة', 'Care comes first': 'العناية أولًا', 'Good hospitality should feel like a friend who knows the way.': 'ينبغي أن تشبه الضيافة الجيدة صديقًا يعرف الطريق.',
    'Local makes it real': 'المحليون يجعلون التجربة أصيلة', 'We go beyond the obvious and listen to people who call a place home.': 'نتجاوز الأماكن المعتادة ونستمع إلى من يعتبرون المكان موطنًا لهم.',
    'Travel at your pace': 'سافر بإيقاعك الخاص', 'Room for a slow morning, a long lunch and a happy detour.': 'وقت لصباح هادئ وغداء طويل واستراحة جميلة في الطريق.',
    'ISLAMABAD · HEAD OFFICE': 'إسلام آباد · المكتب الرئيسي', 'Blue Area, Islamabad': 'المنطقة الزرقاء، إسلام آباد',
    'LAHORE': 'لاهور', 'Gulberg III, Lahore': 'جولبرغ III، لاهور', 'KARACHI': 'كراتشي', 'Clifton Block 5, Karachi': 'كليفتون بلوك 5، كراتشي',
    'Booking with Safarnama': 'الحجز مع سفرنامه', 'Information we collect': 'المعلومات التي نجمعها',
    'Changes and cancellations': 'التغييرات والإلغاءات', 'Travel information': 'معلومات السفر',
    'We want you to know what to expect before you travel. The details of each journey, including inclusions, dates, pricing and applicable terms, are confirmed with you before a booking is finalised.': 'نريد أن تعرف ما تتوقعه قبل السفر. نؤكد معك تفاصيل كل رحلة، بما في ذلك الخدمات والتواريخ والأسعار والشروط، قبل إتمام الحجز.',
    'Clear information, thoughtful service': 'معلومات واضحة وخدمة مدروسة',
    'Contact our team if you have any questions about a specific package or your personal information. We will explain relevant details in plain language and help you make an informed decision.': 'تواصل مع فريقنا إذا كانت لديك أسئلة عن باقة معينة أو معلوماتك الشخصية. سنشرح التفاصيل بلغة واضحة ونساعدك على اتخاذ قرار مستنير.',
    'Personal information and your choices': 'المعلومات الشخصية وخياراتك',
    'We use the details you provide to respond to enquiries, organise travel and provide customer support. We do not collect payment-card details on this website. You can contact us to request an update to your information.': 'نستخدم البيانات التي تقدمها للرد على الاستفسارات وتنظيم السفر وتقديم الدعم. لا نجمع بيانات بطاقات الدفع على هذا الموقع. يمكنك التواصل معنا لطلب تحديث معلوماتك.',
    'Changes to this information': 'تغييرات هذه المعلومات',
    'Travel requirements and business policies may change. The specific terms shared with you for a confirmed booking will apply to that journey.': 'قد تتغير متطلبات السفر وسياسات العمل. تطبق الشروط المحددة التي نشاركها معك على الحجز المؤكد.',
    'Questions? Talk to our team': 'هل لديك أسئلة؟ تواصل مع فريقنا',
    'Reset your password': 'إعادة تعيين كلمة المرور', 'Send reset link': 'إرسال رابط إعادة التعيين',
    'If an account exists for this email, reset instructions will be sent.': 'إذا كان هناك حساب مرتبط بهذا البريد، فسنرسل تعليمات إعادة التعيين.',
    'Visa and entry rules change frequently. This information is a starting point only and is not legal advice. Always confirm current requirements with the relevant embassy before booking.': 'تتغير قواعد التأشيرات والدخول باستمرار. هذه المعلومات مرجع أولي وليست استشارة قانونية. تحقق دائمًا من المتطلبات الحالية لدى السفارة المعنية قبل الحجز.',
    Destination: 'الوجهة', 'General guidance': 'إرشادات عامة', 'Common documents': 'الوثائق الشائعة',
    'Passport, photo, application details': 'جواز السفر، صورة، تفاصيل الطلب', 'Visa required': 'تأشيرة مطلوبة',
    'Passport, photo, confirmed travel details': 'جواز السفر، صورة، تفاصيل السفر المؤكدة',
    'Check current entry rules': 'تحقق من قواعد الدخول الحالية', 'Passport, return ticket, accommodation': 'جواز السفر، تذكرة العودة، الإقامة',
    'Schengen visa': 'تأشيرة شنغن', 'Passport, application, itinerary, supporting documents': 'جواز السفر، الطلب، برنامج الرحلة، الوثائق الداعمة',
    'Ask for visa assistance': 'اطلب المساعدة في التأشيرة',
    'A first-timer’s guide to Hunza': 'دليل الزائر لأول مرة إلى هونزا',
    'Slow mornings, mountain roads and the little things to know before you go.': 'صباحات هادئة وطرق جبلية وأمور صغيرة يجدر معرفتها قبل السفر.',
    'The best of Istanbul, one neighbourhood at a time': 'أفضل ما في إسطنبول، حيًا بعد حي',
    'A city of layers, where the best plan is often to wander.': 'مدينة متعددة الطبقات، وأفضل خطة فيها غالبًا هي التجول.',
    'Packing light for a week away': 'أمتعة خفيفة لرحلة أسبوع',
    'A thoughtful packing list that leaves room for the things you bring home.': 'قائمة أمتعة مدروسة تترك مساحة للأشياء التي ستعود بها.',
    'NORTH PAKISTAN · 6 MIN READ': 'شمال باكستان · 6 دقائق قراءة', 'TÜRKIYE · 5 MIN READ': 'تركيا · 5 دقائق قراءة', 'TRAVEL NOTES · 4 MIN READ': 'ملاحظات سفر · 4 دقائق قراءة',
    'Read the story': 'اقرأ القصة', 'Based on traveller feedback': 'بناءً على آراء المسافرين',
    'Maldives honeymoon': 'شهر عسل في المالديف',
    'Smooth payments in instalments and a very responsive team on WhatsApp.': 'دفعات ميسرة بالتقسيط وفريق سريع الاستجابة عبر واتساب.',
    'Hunza & Skardu': 'هونزا وسكاردو',
    'Great value, comfortable hotels and a guide who knew every road and story.': 'قيمة رائعة وفنادق مريحة ومرشد يعرف كل طريق وحكاية.',
    'A good day on the road': 'يوم جميل على الطريق', 'FIELD NOTES · 6 MIN READ': 'ملاحظات ميدانية · 6 دقائق قراءة',
    'A few things we learned along the way — and hope you find useful.': 'بعض الأمور التي تعلمناها في الطريق ونأمل أن تجدها مفيدة.',
    'WORDS FROM THE SAFARNAMA TEAM · OCTOBER 2026': 'بقلم فريق سفرنامه · أكتوبر 2026',
    'Take the scenic route. Then take your time.': 'اسلك الطريق الجميل، ثم خذ وقتك.',
    'There is a particular kind of quiet that finds you in the mountains. It comes somewhere after the last turn in the road, when the valley opens up and the day suddenly feels wider.': 'هناك سكينة خاصة تجدها في الجبال. تبدأ بعد آخر منعطف، حين ينفتح الوادي ويبدو اليوم أوسع فجأة.',
    'Our favourite journeys leave space for those moments. Ask your guide about the place they grew up. Stop when the light catches the hillside. Make room for a cup of chai that turns into a conversation.': 'تترك رحلاتنا المفضلة مساحة لهذه اللحظات. اسأل مرشدك عن المكان الذي نشأ فيه. توقف حين يلامس الضوء سفح الجبل. خصص وقتًا لكوب شاي يتحول إلى حديث جميل.',
    'The places that stay with us are usually the ones where we stopped rushing.': 'غالبًا ما تبقى في ذاكرتنا الأماكن التي توقفنا فيها عن الاستعجال.',
    'Before you set off': 'قبل الانطلاق',
    'Pack layers, bring comfortable shoes and let someone know your travel plans. The best advice is often simple: ask questions, be curious and remember that a little flexibility goes a long way.': 'اصطحب ملابس مناسبة للطقس وأحذية مريحة وأخبر أحدًا بخطط سفرك. أفضل النصائح بسيطة: اطرح الأسئلة، تحلّ بالفضول، وتذكر أن بعض المرونة تصنع فرقًا كبيرًا.',
    'Find your own journey': 'اعثر على رحلتك', 'A little off the map': 'خارج الخريطة قليلًا',
    '404 · WRONG TURN': '404 · منعطف خاطئ', 'We can’t find that page, but we can help you find somewhere wonderful.': 'لم نعثر على هذه الصفحة، لكن يمكننا مساعدتك في العثور على مكان رائع.',
    'Back to the beginning': 'العودة إلى البداية', 'Explore all journeys': 'اكتشف جميع الرحلات',
    'LOVE SHOWING PEOPLE AROUND?': 'هل تحب تعريف الناس بالأماكن؟', 'Come travel with us as a guide.': 'سافر معنا كمرشد سياحي.',
    'Get in touch': 'تواصل معنا', 'Travel photograph': 'صورة سفر', 'Your request is with us': 'وصلنا طلبك',
    'BOOKING RECEIVED': 'تم استلام الحجز', 'Thanks for starting your journey with Safarnama. Our team will be in touch to confirm the details.': 'شكرًا لبدء رحلتك مع سفرنامه. سيتواصل فريقنا معك لتأكيد التفاصيل.',
    'travel notes': 'ملاحظات السفر',
    Continue: 'متابعة', 'Let’s get you going': 'لنبدأ رحلتك', 'A FEW EASY STEPS': 'بضع خطوات سهلة',
    'Our team will confirm availability and share payment instructions.': 'سيؤكد فريقنا التوافر ويرسل تعليمات الدفع.',
    Türkiye: 'تركيا', 'United Arab Emirates': 'الإمارات العربية المتحدة', Azerbaijan: 'أذربيجان',
    'e-Visa / visa options': 'تأشيرة إلكترونية / خيارات التأشيرة', 'e-Visa': 'تأشيرة إلكترونية',
    DISCOVER: 'اكتشف', 'A place to slow down, look around, and find your own way into the story.': 'مكان تتمهل فيه وتتأمل وتجد طريقك إلى الحكاية بنفسك.',
    'BEST TIME': 'أفضل وقت', 'April – October': 'أبريل – أكتوبر', LANGUAGE: 'اللغة',
    'Local language & English': 'اللغة المحلية والإنجليزية', 'TRIP STYLE': 'طبيعة الرحلة',
    'Easy-going exploration': 'استكشاف على مهل', FROM: 'يبدأ السعر من', 'Why': 'لماذا',
    'stays with you': 'تبقى في ذاكرتك', 'The best memories rarely come from rushing. Take in the scenery, meet the people, and let the day find its own rhythm.': 'نادرًا ما تأتي أجمل الذكريات من العجلة. استمتع بالمناظر، والتقِ بالناس، ودع اليوم يسير بإيقاعه الخاص.',
    'A PLACE TO GET LOST (A LITTLE)': 'تجوّل واكتشف المكان على مهل',
    Language: 'اللغة', Currency: 'العملة', 'Mobile language': 'اختر اللغة', 'Mobile currency': 'اختر العملة',
    'Open menu': 'افتح القائمة', 'Close menu': 'أغلق القائمة',
    'Your request is saved.': 'تم حفظ طلبك.',
    'Thank you. Your reference is': 'شكرًا لك. رقمك المرجعي هو',
    'Confirmation email and WhatsApp message sent.': 'تم إرسال رسالة التأكيد عبر البريد الإلكتروني وواتساب.',
    'Confirmation email sent.': 'تم إرسال رسالة التأكيد عبر البريد الإلكتروني.',
    'WhatsApp confirmation sent; email delivery is not configured.': 'تم إرسال التأكيد عبر واتساب؛ لم يتم إعداد البريد الإلكتروني.',
    'Your request is saved; notification setup or delivery needs attention, and our team will follow up.': 'تم حفظ طلبك؛ تحتاج الإشعارات إلى إعداد أو معالجة، وسيتواصل معك فريقنا.',
    'Find your way around': 'اكتشف المكان من حولك', 'LET’S MAKE A PLAN': 'لنخطط للرحلة',
    'Want a trip made around you?': 'هل ترغب في رحلة مصممة لك؟',
  },
}
function translate(text: string, language: Language) {
  return language === 'English' ? text : translations[language][text] || text
}
function paymentMethodLabel(method: string) {
  return ({ advisor: 'Arrange with travel advisor', 'bank-transfer': 'Bank transfer', jazzcash: 'JazzCash', easypaisa: 'Easypaisa' } as Record<string, string>)[method] || method
}
function restoreFormValues(form: HTMLFormElement | null, values: Record<string, string>) {
  if (!form) return
  for (const control of Array.from(form.elements)) {
    if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement)) continue
    const value = values[control.name]
    if (value === undefined) continue
    if (control instanceof HTMLInputElement && control.type === 'checkbox') control.checked = value === 'true'
    else control.value = value
  }
}
const tours: Tour[] = [
  { slug: 'switzerland-lucerne-interlaken-zurich', title: 'Switzerland: Lucerne, Interlaken & Zurich', country: 'Switzerland', duration: '8 days · 7 nights', price: 685000, image: photos.switzerland, type: 'International', rating: 4.9 },
  { slug: 'turkey-istanbul-cappadocia', title: 'Turkey: Istanbul & Cappadocia', country: 'Turkey', duration: '7 days · 6 nights', price: 329000, image: photos.turkey, type: 'International', rating: 4.8 },
  { slug: 'dubai-city-desert', title: 'Dubai: City & Desert Experience', country: 'UAE', duration: '5 days · 4 nights', price: 189000, image: photos.dubai, type: 'International', rating: 4.7 },
  { slug: 'thailand-bangkok-phuket', title: 'Thailand: Bangkok & Phuket', country: 'Thailand', duration: '6 days · 5 nights', price: 215000, image: photos.thailand, type: 'International', rating: 4.8 },
  { slug: 'malaysia-kuala-lumpur-langkawi', title: 'Malaysia: Kuala Lumpur & Langkawi', country: 'Malaysia', duration: '7 days · 6 nights', price: 245000, image: photos.malaysia, type: 'Honeymoon', rating: 4.9 },
  { slug: 'azerbaijan-baku-gabala', title: 'Azerbaijan: Baku & Gabala', country: 'Azerbaijan', duration: '5 days · 4 nights', price: 168000, image: photos.dubai, type: 'International', rating: 4.7 },
  { slug: 'maldives-resort-escape', title: 'Maldives: Resort Escape', country: 'Maldives', duration: '5 days · 4 nights', price: 389000, image: photos.maldives, type: 'Honeymoon', rating: 5 },
  { slug: 'hunza-skardu-explorer', title: 'Hunza & Skardu Explorer', country: 'Pakistan', duration: '7 days · 6 nights', price: 89000, image: photos.hunza, type: 'Domestic', rating: 4.9 },
  { slug: 'swat-kalam-malam-jabba', title: 'Swat, Kalam & Malam Jabba', country: 'Pakistan', duration: '4 days · 3 nights', price: 46000, image: photos.skardu, type: 'Domestic', rating: 4.8 },
]
const destinations = [
  { name: 'Switzerland', country: 'Europe', price: '685,000', image: photos.switzerland },
  { name: 'Hunza Valley', country: 'Pakistan', price: '89,000', image: photos.hunza },
  { name: 'Istanbul', country: 'Turkey', price: '329,000', image: photos.turkey },
  { name: 'Dubai', country: 'UAE', price: '189,000', image: photos.dubai },
  { name: 'Maldives', country: 'Indian Ocean', price: '389,000', image: photos.maldives },
  { name: 'Langkawi', country: 'Malaysia', price: '245,000', image: photos.malaysia },
]
const navItems = [['Explore', '/explore'], ['Tour Guide', '/guides'], ['Blog', '/blog'], ['About Us', '/about'], ['Contact Us', '/contact']]
const footerLinks = [
  { title: 'Explore', links: [['Destinations', '/explore'], ['Tour packages', '/tours'], ['Our guides', '/guides'], ['Plan a trip', '/plan-my-trip']] },
  { title: 'Support', links: [['Frequently asked questions', '/faq'], ['Visa information', '/visa-info'], ['Reviews', '/reviews'], ['Photo gallery', '/gallery']] },
  { title: 'Information', links: [['About Safarnama', '/about'], ['Contact us', '/contact'], ['Terms & conditions', '/terms'], ['Privacy policy', '/privacy'], ['Refund policy', '/refund-policy']] },
]
const adminModules = ['Dashboard', 'Destinations', 'Tour packages', 'Pricing & availability', 'Bookings', 'Payments & refunds', 'Customers (CRM)', 'Enquiries & leads', 'Tour guides', 'Blog / CMS', 'Pages & banners', 'Reviews', 'Coupons & offers', 'Visa tracking', 'Translations', 'Staff & roles', 'Reports', 'Notifications & templates', 'Media library', 'Settings & activity log']
const adminFields: Record<string, string[]> = {
  Destinations: ['country', 'region', 'bestSeason', 'startingPrice'],
  'Tour packages': ['destination', 'packageType', 'duration', 'pricePKR', 'departureDates', 'capacity'],
  'Pricing & availability': ['package', 'departureDate', 'seatsAvailable', 'pricePKR', 'bookingCutoff'],
  'Payments & refunds': ['bookingReference', 'amountPKR', 'method', 'transactionReference', 'processedAt'],
  'Customers (CRM)': ['email', 'phone', 'customerSince', 'notes'],
  'Enquiries & leads': ['email', 'phone', 'destination', 'source', 'followUpDate'],
  'Tour guides': ['name', 'destination', 'languages', 'phone', 'dailyRatePKR'],
  'Blog / CMS': ['slug', 'author', 'category', 'coverImage', 'publishedAt'],
  'Pages & banners': ['path', 'eyebrow', 'bannerImage', 'intro'],
  Reviews: ['customer', 'package', 'rating', 'reviewDate'],
  'Coupons & offers': ['code', 'discountPercent', 'startsAt', 'endsAt', 'usageLimit'],
  'Visa tracking': ['customer', 'destination', 'visaType', 'submittedAt', 'dueDate'],
  Translations: ['key', 'language', 'translation'],
  'Staff & roles': ['email', 'role', 'phone'],
  Reports: ['reportType', 'dateFrom', 'dateTo', 'notes'],
  'Notifications & templates': ['channel', 'subject', 'template', 'enabled'],
  'Media library': ['fileUrl', 'altText', 'mediaType'],
  'Settings & activity log': ['settingKey', 'settingValue', 'notes'],
}
const adminFieldLabel = (field: string) => field.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, letter => letter.toUpperCase())
const currencyRates: Record<string, number> = { PKR: 1, USD: 0.00358, AED: 0.01315, EUR: 0.00329 }
const money = (amount: number, currency = 'PKR') => new Intl.NumberFormat(currency === 'PKR' ? 'en-PK' : 'en', {
  style: 'currency', currency, maximumFractionDigits: currency === 'PKR' ? 0 : 2,
}).format(Math.round(amount * (currencyRates[currency] || 1) * 100) / 100)
function notificationFollowUp(notifications: { email?: { customer?: { status?: string } }; whatsapp?: { status?: string } } | undefined, language: Language) {
  const emailStatus = notifications?.email?.customer?.status
  const whatsappStatus = notifications?.whatsapp?.status
  if (emailStatus === 'sent' && whatsappStatus === 'sent') return ` ${translate('Confirmation email and WhatsApp message sent.', language)}`
  if (emailStatus === 'sent' && whatsappStatus === 'not-opted-in') return ` ${translate('Confirmation email sent.', language)}`
  if (whatsappStatus === 'sent') return ` ${translate('WhatsApp confirmation sent; email delivery is not configured.', language)}`
  return ` ${translate('Your request is saved; notification setup or delivery needs attention, and our team will follow up.', language)}`
}

function Header() {
  const { currency, setCurrency } = useContext(CurrencyContext)
  const { language, setLanguage } = useContext(LanguageContext)
  const [scrolled, setScrolled] = useState(window.scrollY > 50)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
    <div className="nav-shell">
      <Link to="/" className="brand" aria-label="Safarnama Tours home"><span className="brand-mark"><Plane size={20} /></span><span>SAFARNAMA<small>TOURS</small></span></Link>
      <nav className="desktop-nav">{navItems.map(([label, path]) => <Link key={path} to={path}>{translate(label, language)}</Link>)}</nav>
      <div className="nav-actions">
        <label className="select-wrap"><Globe2 size={15} /><select aria-label={translate('Language', language)} value={language} onChange={e => setLanguage(e.target.value as Language)}><option>English</option><option>Urdu</option><option>Arabic</option></select><ChevronDown size={12} /></label>
        <label className="select-wrap currency-select"><select aria-label={translate('Currency', language)} value={currency} onChange={e => setCurrency(e.target.value)}>{['PKR', 'USD', 'AED', 'EUR'].map(v => <option key={v}>{v}</option>)}</select><ChevronDown size={12} /></label>
        <Link to="/about" className="learn-link">{translate('Learn More', language)}</Link>
        <Link to="/plan-my-trip" className="round-link" aria-label={translate('Plan your trip', language)}><ArrowUpRight size={19} /></Link>
        <Link to="/login" className="account-link">{translate('Sign in', language)}</Link>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={translate(open ? 'Close menu' : 'Open menu', language)}>{open ? <X /> : <Menu />}</button>
      </div>
    </div>
    {open && <div className="mobile-drawer"><nav>{navItems.map(([label, path]) => <Link onClick={() => setOpen(false)} key={path} to={path}>{translate(label, language)}<ArrowRight size={17} /></Link>)}</nav><div className="drawer-controls"><select aria-label={translate('Mobile language', language)} value={language} onChange={e => setLanguage(e.target.value as Language)}><option>English</option><option>Urdu</option><option>Arabic</option></select><select aria-label={translate('Mobile currency', language)} value={currency} onChange={e => setCurrency(e.target.value)}>{['PKR', 'USD', 'AED', 'EUR'].map(v => <option key={v}>{v}</option>)}</select></div><Link className="button button-dark" to="/plan-my-trip" onClick={() => setOpen(false)}>{translate('Book a Tour Plan', language)} <ArrowUpRight size={16} /></Link></div>}
  </header>
}

function Footer() {
  const { language } = useContext(LanguageContext)
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  async function subscribe(e: React.FormEvent) {
    e.preventDefault()
    try {
      const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
      if (!response.ok) throw new Error('Subscription failed')
      setNotice('You are on the list. Look out for our next trip.')
      setEmail('')
    } catch { setNotice('Newsletter service is unavailable right now. Please try again later.') }
  }
  return <footer className="footer">
    <div className="footer-grid">
      <div className="footer-brand"><Link to="/" className="brand"><span className="brand-mark"><Plane size={20} /></span><span>SAFARNAMA<small>TOURS</small></span></Link><p>{translate('Licensed tour operator arranging international and domestic journeys with the warmth of Pakistani hospitality.', language)}</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram">◎</a><a href="https://facebook.com" aria-label="Facebook">f</a><a href="https://youtube.com" aria-label="YouTube">▶</a><a href="https://wa.me/923001234567" aria-label="WhatsApp">✆</a></div></div>
      {footerLinks.map(group => <div className="footer-col" key={group.title}><h3>{translate(group.title, language)}</h3>{group.links.map(([label, path]) => <Link key={path} to={path}>{translate(label, language)}</Link>)}</div>)}
      <div className="footer-contact"><h3>{translate('Come say hello', language)}</h3><p>{translate('Office 12, 2nd Floor, Business Plaza', language)}<br />{translate('Blue Area, Islamabad, Pakistan', language)}</p><a href="tel:+923001234567">+92 300 1234567</a><a href="mailto:info@safarnamatours.pk">info@safarnamatours.pk</a><small>{translate('Monday – Saturday · 10:00–19:00 PKT', language)}</small></div>
      <div className="footer-news"><h3>{translate('Get seasonal deals', language)}</h3><p>{translate('Thoughtful trip ideas, occasional offers. No noise.', language)}</p><form onSubmit={subscribe}><input required type="email" placeholder={translate('Your email address', language)} value={email} onChange={e => setEmail(e.target.value)} /><button type="submit" aria-label={translate('Subscribe', language)}><ArrowRight size={18} /></button></form>{notice && <small role="status">{translate(notice, language)}</small>}</div>
    </div>
    <div className="footer-bottom"><span>© 2026 Safarnama Tours (Pvt.) Ltd. All rights reserved.</span><span>Visa · Mastercard · JazzCash · Easypaisa</span><span>EN &nbsp; UR &nbsp; AR</span></div>
  </footer>
}

function WhatsApp() { const { language } = useContext(LanguageContext); return <a className="whatsapp" href="https://wa.me/923001234567?text=Hello%20Safarnama%20Tours" target="_blank" rel="noreferrer" aria-label={translate('Chat with us on WhatsApp', language)}>✆</a> }
function SectionHeading({ eyebrow, title, copy, light = false }: { eyebrow?: string; title: string; copy?: string; light?: boolean }) {
  const { language } = useContext(LanguageContext)
  return <div className={`section-heading ${light ? 'light' : ''}`}><span className="eyebrow">{translate(eyebrow || 'TRAVEL, THOUGHTFULLY', language)}</span><h2>{translate(title, language)}</h2>{copy && <p>{translate(copy, language)}</p>}</div>
}
function DestinationCard({ item }: { item: typeof destinations[number] }) {
  const { language } = useContext(LanguageContext)
  return <Link className="destination-card" to={`/destinations/${item.name.toLowerCase().replaceAll(' ', '-')}`} style={{ backgroundImage: `linear-gradient(180deg, transparent 20%,rgba(0,20,45,.78)),url("${item.image}")` }}><span className="destination-country">{translate(item.country, language)}</span><div><h3>{translate(item.name, language)}</h3><p>{translate('From', language)} <b>PKR {item.price}</b></p></div><span className="card-arrow"><ArrowUpRight size={18} /></span></Link>
}
function TourCard({ tour }: { tour: Tour }) {
  const { currency } = useContext(CurrencyContext)
  const { language } = useContext(LanguageContext)
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('safarnama-wishlist') || '[]').includes(tour.slug))
  function toggle() {
    const list: string[] = JSON.parse(localStorage.getItem('safarnama-wishlist') || '[]')
    const next = saved ? list.filter(i => i !== tour.slug) : [...list, tour.slug]
    localStorage.setItem('safarnama-wishlist', JSON.stringify(next))
    setSaved(!saved)
  }
  const badge = tour.type === 'Domestic' ? 'LOCAL FAVOURITE' : tour.type === 'Honeymoon' ? 'MADE FOR TWO' : 'CURATED ESCAPE'
  return <article className="tour-card"><Link to={`/tours/${tour.slug}`} className="tour-image" style={{ backgroundImage: `url("${tour.image}")` }}><span className="tour-badge">{translate(badge, language)}</span></Link><button className={`wishlist ${saved ? 'saved' : ''}`} onClick={toggle} aria-label={translate(saved ? 'Remove from wishlist' : 'Add to wishlist', language)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button><div className="tour-info"><div className="tour-meta"><span>{translate(tour.duration, language)}</span><span><Star size={13} fill="currentColor" /> {tour.rating}</span></div><Link to={`/tours/${tour.slug}`}><h3>{translate(tour.title, language)}</h3></Link><div className="tour-price"><span>{translate('From', language)} <b>{money(tour.price, currency)}</b><small>{translate(' / person', language)}</small></span><Link to={`/tours/${tour.slug}`} aria-label={`${translate('View', language)} ${translate(tour.title, language)}`}><ArrowUpRight size={18} /></Link></div></div></article>
}
function Home() {
  const { language } = useContext(LanguageContext)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const text = (value: string) => translate(value, language)
  return <>
    <section className="hero" style={{ backgroundImage: `linear-gradient(180deg,rgba(0,35,88,.43) 0%,rgba(0,35,88,.03) 44%,rgba(11,30,56,.68) 100%),url("${photos.switzerland}")` }}>
      <div className="hero-caption"><span className="hero-kicker">{text('A little farther. A lot more wonder.')}</span><h1>{text('EXPLORE')}</h1><h2>{text('SWITZERLAND')}</h2><p>{text('The Home of Hospitality')}</p><Link to="/plan-my-trip" className="hero-cta">{text('Book a Tour Plan')} <span><ArrowUpRight size={19} /></span></Link></div>
      <div className="hero-count"><b>01</b><span></span> 04</div>
      <div className="hero-bottom-note"><span>01 / 04</span><span>{text('Curated journeys, made personal')}</span><ArrowDown size={16} /></div>
      <form className="quick-search" onSubmit={e => { e.preventDefault(); navigate(`/tours?search=${encodeURIComponent(search)}`) }}><label><span>{text('Where to?')}</span><input placeholder={text('Choose a destination')} value={search} onChange={e => setSearch(e.target.value)} /></label><label><span>{text('When?')}</span><input aria-label={text('Travel month')} type="month" /></label><label><span>{text('Travellers')}</span><select aria-label={text('Number of travellers')}><option>{text('2 travellers')}</option><option>{text('1 traveller')}</option><option>{text('3 travellers')}</option><option>{text('4+ travellers')}</option></select></label><button aria-label={text('Search trips')} type="submit"><Search size={20} /></button></form>
    </section>
    <main>
      <section className="section destinations-section"><div className="section-top"><SectionHeading eyebrow="FIND YOUR SOMEWHERE" title="Places that stay with you" copy="From the stillness of the north to cities that never stop surprising."/><Link className="text-link" to="/explore">{text('Explore all places')} <ArrowUpRight size={16} /></Link></div><div className="destination-grid">{destinations.map(item => <DestinationCard key={item.name} item={item} />)}</div></section>
      <section className="section tours-section"><div className="section-top"><SectionHeading eyebrow="THE GOOD PART STARTS HERE" title="Journeys worth the miles" copy="Small details make a big difference. Every itinerary is designed with care."/><Link className="text-link" to="/tours">{text('All our journeys')} <ArrowUpRight size={16} /></Link></div><TourCollection tours={tours.slice(0, 4)} /></section>
      <section className="values-band"><div className="values-intro"><span className="eyebrow">{text('THE SAFARNAMA WAY')}</span><h2>{text('Travel well.')}<br />{text('Feel at home.')}</h2><p>{text("Good trips don't happen by accident. They're made by people who care about all the little things.")}</p><Link to="/about" className="button button-light">{text('Why travel with us')} <ArrowUpRight size={16} /></Link></div><div className="value-list"><div><ShieldCheck /><span><b>{text('Thoughtfully planned')}</b><small>{text('Every detail considered, every step of the way.')}</small></span></div><div><Users /><span><b>{text('People make the place')}</b><small>{text('Local guides who become your favourite part.')}</small></span></div><div><Compass /><span><b>{text('Room to roam')}</b><small>{text('Flexible journeys, never just a checklist.')}</small></span></div></div></section>
      <section className="section process-section"><SectionHeading eyebrow="EASY AS IT SHOULD BE" title="From daydream to departure" /><div className="process-grid">{[['01','Find your somewhere','Browse trips that feel like you.'],['02','Make it yours','Tell us what matters and we’ll tailor the details.'],['03','Leave the rest to us','From the first hello to the journey home.']].map(([n,t,d]) => <div className="process-item" key={n}><span>{n}</span><h3>{text(t)}</h3><p>{text(d)}</p></div>)}</div></section>
      <section className="testimonial-section" style={{ backgroundImage: `linear-gradient(90deg,rgba(0,26,63,.86),rgba(0,26,63,.47)),url("${photos.mountain}")` }}><span className="eyebrow">{text('KIND WORDS, REAL JOURNEYS')}</span><div className="testimonial-stars">★★★★★</div><blockquote>“{text('Everything was arranged perfectly, from visa to halal meals. Our guide made the trip special for the kids.')}”</blockquote><p>Ayesha K. <span>· {text('Turkey, 7 days')}</span></p><Link to="/reviews" className="button button-light">{text('More traveller stories')} <ArrowUpRight size={16} /></Link></section>
      <section className="newsletter-cta"><div><span className="eyebrow">{text('A NOTE FROM THE ROAD')}</span><h2>{text('Your next favourite place')}<br />{text('is out there.')}</h2></div><Link to="/plan-my-trip" className="button button-dark">{text('Let’s plan it')} <ArrowUpRight size={16} /></Link></section>
    </main>
  </>
}

function TourCollection({ tours: items }: { tours: Tour[] }) { return <div className="tour-grid">{items.map(tour => <TourCard key={tour.slug} tour={tour} />)}</div> }

const pageMap: Record<string, { title: string; eyebrow: string; intro: string; image?: string }> = {
  explore: { title: 'A world of somewhere', eyebrow: 'GO A LITTLE FURTHER', intro: 'Big landscapes, small moments, and places that make you feel something.', image: photos.hunza },
  tours: { title: 'Journeys worth the miles', eyebrow: 'OUR JOURNEYS', intro: 'Considered itineraries, good people, and just the right amount of adventure.', image: photos.mountain },
  guides: { title: 'Meet your people', eyebrow: 'THE ONES WHO KNOW', intro: 'Local experts, big-hearted hosts, and storytellers of the places they call home.', image: photos.hunza },
  blog: { title: 'Notes from the road', eyebrow: 'FIELD NOTES', intro: 'Practical advice, stories worth sharing, and a little inspiration for your next trip.', image: photos.turkey },
  about: { title: 'Travel, with heart', eyebrow: 'OUR STORY', intro: 'We believe the best journeys bring people closer — to places, to each other, and to themselves.', image: photos.switzerland },
  contact: { title: 'Let’s talk somewhere', eyebrow: 'WE’RE ALL EARS', intro: 'Tell us what you’re dreaming up. We’ll help you figure out the rest.', image: photos.skardu },
  'plan-my-trip': { title: 'Your trip, your way', eyebrow: 'MADE AROUND YOU', intro: 'Share a few details and our travel team will put together a thoughtful plan.', image: photos.hunza },
  gallery: { title: 'A little more of the world', eyebrow: 'POSTCARDS FROM OUT THERE', intro: 'A glimpse of the places, people and small moments we bring home.', image: photos.switzerland },
  reviews: { title: 'The stories they bring home', eyebrow: 'TRAVELLER STORIES', intro: 'The best recommendation is a friend who has already been.', image: photos.maldives },
  faq: { title: 'A few good answers', eyebrow: 'GOOD TO KNOW', intro: 'The practical bits, made simple. Still have a question? We’re right here.', image: photos.mountain },
  'visa-info': { title: 'The paperwork, handled', eyebrow: 'TRAVEL SMARTER', intro: 'A helpful starting point for travel documents. Requirements can change — we’ll help you check.', image: photos.turkey },
  login: { title: 'Welcome back', eyebrow: 'YOUR TRAVEL SPACE', intro: 'Sign in to find your bookings, saved trips and personal details.' },
  register: { title: 'The first step is yours', eyebrow: 'JOIN US', intro: 'Create an account to keep your plans, bookings and favourite places together.' },
  'password/reset': { title: 'A fresh start', eyebrow: 'ACCOUNT HELP', intro: 'Enter the email linked to your account and we’ll send password reset instructions.' },
  terms: { title: 'Terms & conditions', eyebrow: 'THE IMPORTANT BITS', intro: 'Clear expectations help make every journey better.' },
  privacy: { title: 'Your privacy matters', eyebrow: 'PRIVACY POLICY', intro: 'We treat your personal information with care and only use it to help with your journey.' },
  'refund-policy': { title: 'Changes happen', eyebrow: 'CANCELLATION & REFUNDS', intro: 'Here is how changes and cancellations are handled.' },
  'account': { title: 'Your travel dashboard', eyebrow: 'GOOD TO SEE YOU', intro: 'Your next trip, saved journeys and account details, all in one place.' },
  'account/bookings': { title: 'Your journeys', eyebrow: 'BOOKINGS', intro: 'Keep an eye on upcoming plans and revisit the trips you have taken.' },
  'account/wishlist': { title: 'Saved for later', eyebrow: 'YOUR WISHLIST', intro: 'All those places you can’t stop thinking about.' },
  'account/profile': { title: 'Your details', eyebrow: 'PROFILE & DOCUMENTS', intro: 'Keep your traveller information up to date for a smoother trip.' },
  'account/support': { title: 'We’re here to help', eyebrow: 'SUPPORT', intro: 'Send a note to our team and we’ll get back to you.' },
}

function PageBanner({ page }: { page: { title: string; eyebrow: string; intro: string; image?: string } }) {
  const { language } = useContext(LanguageContext)
  return <section className={`page-banner ${page.image ? '' : 'banner-plain'}`} style={page.image ? { backgroundImage: `linear-gradient(90deg,rgba(0,35,88,.78),rgba(0,35,88,.12)),url("${page.image}")` } : undefined}><div className="banner-content"><span className="eyebrow">{translate(page.eyebrow, language)}</span><h1>{translate(page.title, language)}</h1><p>{translate(page.intro, language)}</p><div className="breadcrumbs"><Link to="/">{translate('Home', language)}</Link><span>/</span><span>{translate(page.eyebrow, language)}</span></div></div></section>
}

function ToursPage({ mode = 'all' }: { mode?: string }) {
  const { language } = useContext(LanguageContext)
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const initialSearch = params.get('search') || ''
  const [search, setSearch] = useState(initialSearch)
  const [type, setType] = useState('All journeys')
  const filtered = useMemo(() => tours.filter(t => (type === 'All journeys' || t.type === type) && `${t.title} ${t.country}`.toLowerCase().includes(search.toLowerCase())), [search, type])
  const text = (value: string) => translate(value, language)
  return <><PageBanner page={pageMap[mode === 'destinations' ? 'explore' : 'tours']} /><main className="section listing-section"><div className="filter-toolbar"><label className="search-field"><Search size={18} /><input placeholder={text('Find a trip or destination')} value={search} onChange={e => setSearch(e.target.value)} /></label><div className="filter-pills">{['All journeys', 'International', 'Domestic', 'Honeymoon'].map(item => <button key={item} className={type === item ? 'active' : ''} onClick={() => setType(item)}>{text(item)}</button>)}</div><span className="result-count">{filtered.length} {text('journeys')}</span></div>{mode === 'destinations' ? <div className="destination-grid listing-destinations">{destinations.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase())).map(item => <DestinationCard key={item.name} item={item} />)}</div> : <TourCollection tours={filtered} />}{filtered.length === 0 && <div className="empty-state"><Compass size={35} /><h3>{text('No journeys found just yet')}</h3><p>{text('Try a different search, or tell us what you’re looking for.')}</p><Link to="/plan-my-trip" className="button button-dark">{text('Plan a custom trip')} <ArrowUpRight size={16} /></Link></div>}<div className="help-strip"><div><span className="eyebrow">{text('NOT QUITE FOUND IT?')}</span><h3>{text('Tell us what you have in mind.')}</h3></div><Link className="button button-light" to="/plan-my-trip">{text('Plan your own trip')} <ArrowUpRight size={16} /></Link></div></main></>
}

function DestinationDetail() {
  const { language } = useContext(LanguageContext)
  const { slug = '' } = useParams()
  const dest = destinations.find(d => d.name.toLowerCase().replaceAll(' ', '-') === slug) || destinations[0]
  const destTours = tours.filter(t => t.country.toLowerCase() === dest.name.toLowerCase() || (dest.name === 'Hunza Valley' && t.country === 'Pakistan'))
  const t = (value: string) => translate(value, language)
  return <><PageBanner page={{ title: dest.name, eyebrow: `${t('DISCOVER')} ${t(dest.country).toUpperCase()}`, intro: `${t('A place to slow down, look around, and find your own way into the story.')} ${t('FROM')} PKR ${dest.price}.`, image: dest.image }} /><main className="section destination-detail"><div className="facts-row"><span><small>{t('BEST TIME')}</small>{t('April – October')}</span><span><small>{t('LANGUAGE')}</small>{t('Local language & English')}</span><span><small>{t('TRIP STYLE')}</small>{t('Easy-going exploration')}</span><span><small>{t('FROM')}</small>PKR {dest.price}</span></div><SectionHeading eyebrow="A PLACE TO GET LOST (A LITTLE)" title={`${t('Why')} ${t(dest.name)} ${t('stays with you')}`} copy="The best memories rarely come from rushing. Take in the scenery, meet the people, and let the day find its own rhythm."/><div className="detail-photo" style={{ backgroundImage: `url("${dest.image}")` }} /><h2>{t('Find your way around')}</h2><div className="tour-grid">{(destTours.length ? destTours : tours.slice(0, 3)).map(tour => <TourCard key={tour.slug} tour={tour} />)}</div><div className="help-strip"><div><span className="eyebrow">{t('LET’S MAKE A PLAN')}</span><h3>{t('Want a trip made around you?')}</h3></div><Link className="button button-light" to="/plan-my-trip">{t('Plan your trip')} <ArrowUpRight size={16} /></Link></div></main></>
}

function TourDetail() {
  const { currency } = useContext(CurrencyContext)
  const { language } = useContext(LanguageContext)
  const { slug = '' } = useParams()
  const tour = tours.find(t => t.slug === slug) || tours[0]
  const [day, setDay] = useState(1)
  const [adults, setAdults] = useState(2)
  const [departure, setDeparture] = useState('2026-10-10')
  const dayTitles = ['Arrive & settle in', 'Take the scenic route', 'A day to explore', 'Local flavours & little finds', 'The long way home']
  return <>
    <PageBanner page={{ title: tour.title, eyebrow: `${translate(tour.duration, language).toUpperCase()} · ${translate(tour.country, language).toUpperCase()}`, intro: translate('A considered escape with the details taken care of.', language), image: tour.image }} />
    <main className="section tour-detail">
      <div className="detail-summary">
        <div>
          <span className="eyebrow">{translate('A GOOD WAY TO GET AWAY', language)}</span>
          <h2>{translate('More than a place on the map.', language)}</h2>
          <p>{translate('Thoughtfully paced days, comfortable stays, local hosts and plenty of room to make it your own. Our team is with you from your first question to the journey home.', language)}</p>
          <div className="detail-highlights">
            {['Small-group friendly', 'Local guides', 'Visa guidance', 'Halal-friendly options'].map(item => <span key={item}><Check /> {translate(item, language)}</span>)}
          </div>
        </div>
        <aside className="booking-card">
          <span className="eyebrow">{translate('YOUR JOURNEY STARTS HERE', language)}</span>
          <h3>{translate('From', language)} {money(tour.price, currency)} <small>{translate(' / person', language)}</small></h3>
          <label>{translate('Choose a departure', language)}<input aria-label={translate('Choose a departure', language)} type="date" value={departure} onChange={e => setDeparture(e.target.value)} /></label>
          <label>{translate('Travellers', language)}<div className="number-control"><button aria-label={translate('Remove one traveller', language)} onClick={() => setAdults(Math.max(1, adults - 1))}>−</button><span>{adults} {translate('adults', language)}</span><button aria-label={translate('Add one traveller', language)} onClick={() => setAdults(adults + 1)}>+</button></div></label>
          <div className="booking-total"><span>{translate('Estimated total', language)}</span><b>{money(tour.price * adults, currency)}</b></div>
          <Link className="button button-dark full-button" to={`/book/${tour.slug}`}>{translate('Start booking', language)} <ArrowUpRight size={16} /></Link>
          <a className="text-link centered" href="https://wa.me/923001234567">{translate('Ask us on WhatsApp', language)} <ArrowRight size={15} /></a>
        </aside>
      </div>
      <div className="itinerary-block">
        <SectionHeading eyebrow="A LITTLE SNEAK PEEK" title="Days with room to breathe" copy="A sample itinerary — your final day-by-day plan is tailored to your departure." />
        <div className="itinerary-list">{Array.from({ length: Math.min(Number.parseInt(tour.duration, 10), dayTitles.length) }, (_, i) => <div className="itinerary-item" key={i}>
          <button aria-expanded={day === i + 1} onClick={() => setDay(day === i + 1 ? 0 : i + 1)}><span>{translate('DAY', language)} {String(i + 1).padStart(2, '0')}</span><b>{translate(dayTitles[i], language)}</b><ChevronDown className={day === i + 1 ? 'rotated' : ''} /></button>
          {day === i + 1 && <p>{translate('A gentle start, a warm welcome from your local host, and time to discover the neighbourhood at your own pace. Breakfast included.', language)}</p>}
        </div>)}</div>
      </div>
      <SectionHeading eyebrow="YOU MIGHT ALSO LOVE" title="A few more places to go" />
      <TourCollection tours={tours.filter(t => t.slug !== tour.slug).slice(0, 3)} />
    </main>
  </>
}

function BookingPage() {
  const { currency } = useContext(CurrencyContext)
  const { language } = useContext(LanguageContext)
  const { slug = '' } = useParams()
  const tour = tours.find(t => t.slug === slug) || tours[0]
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState('')
  const [paymentOptions, setPaymentOptions] = useState<PaymentOption[]>([])
  const [paymentOptionsError, setPaymentOptionsError] = useState('')
  const [bookingFields, setBookingFields] = useState<Record<string, string>>({})
  const bookingFieldsRef = useRef(bookingFields)
  const navigate = useNavigate()
  useEffect(() => {
    let active = true
    fetch('/api/payment-options')
      .then(async response => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.error || 'Could not load payment options.')
        if (!Array.isArray(body)) throw new Error('Payment options are unavailable.')
        if (active) setPaymentOptions(body)
      })
      .catch(error => {
        if (active) setPaymentOptionsError(error instanceof Error ? error.message : 'Could not load payment options.')
      })
    return () => { active = false }
  }, [])
  useEffect(() => {
    bookingFieldsRef.current = bookingFields
  }, [bookingFields])
  useEffect(() => {
    restoreFormValues(document.querySelector<HTMLFormElement>('form.booking-form'), bookingFieldsRef.current)
  }, [step])
  async function submitBooking(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (step < 5) { setStep(step + 1); return }
    const form = new FormData(e.currentTarget)
    const values = { ...bookingFields, ...Object.fromEntries(form.entries()) }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      const token = localStorage.getItem('safarnama-token')
      if (token) headers.Authorization = `Bearer ${token}`
      const response = await fetch('/api/bookings', { method: 'POST', headers, body: JSON.stringify({ packageSlug: tour.slug, date: values.departure, name: values.name, email: values.email, phone: values.phone, travellers: Number(values.travellers || 1), paymentMethod: values.payment, paymentReference: values.payment === 'advisor' ? '' : values.paymentReference, whatsappOptIn: values.whatsappOptIn === 'true' }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not create booking')
      setMessage(`${translate('Reference', language)} ${data.reference} · ${translate('Your request is saved.', language)}${notificationFollowUp(data.notifications, language)}`)
      setDone(true)
      navigate(`/booking/confirmed/${data.reference}`, { state: { payment: data.payment } })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Booking service is unavailable. Please try again.') }
  }
  return <>
    <PageBanner page={{ title: done ? 'Your next chapter begins' : 'Let’s get you going', eyebrow: 'A FEW EASY STEPS', intro: done ? message : `${translate('Booking', language)} ${translate(tour.title, language)} · ${translate('From', language)} ${money(tour.price, currency)} ${translate('per person', language)}`, image: tour.image }} />
    <main className="section booking-section">
      {done ? <div className="confirmation-card"><span className="confirmation-icon"><Check /></span><h2>{translate('Thanks for choosing Safarnama.', language)}</h2><p>{translate(message, language)}</p><p className="muted">{translate('This is a booking request — payment will be arranged securely with our team.', language)}</p><Link to="/account/bookings" className="button button-dark">{translate('View my bookings', language)} <ArrowUpRight size={16} /></Link></div> : <>
        <div className="stepper">{['Your trip', 'Travellers', 'Add-ons', 'Review', 'Payment'].map((name, i) => <div key={name} className={step === i + 1 ? 'current' : step > i + 1 ? 'complete' : ''}><span>{step > i + 1 ? <Check size={15} /> : i + 1}</span><small>{translate(name, language)}</small></div>)}</div>
        <form className="booking-form" onChange={e => {
          const target = e.target
          if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return
          if (target.name) setBookingFields(previous => ({ ...previous, [target.name]: target instanceof HTMLInputElement && target.type === 'checkbox' ? String(target.checked) : target.value }))
        }} onSubmit={submitBooking}>
          {step === 1 && <div className="form-panel"><h2>{translate('Your trip details', language)}</h2><p>{translate('Let’s get the basics in place.', language)}</p><label>{translate('Departure date', language)}<input name="departure" type="date" defaultValue="2026-10-10" required /></label><label>{translate('Number of travellers', language)}<select name="travellers"><option value="1">{translate('1 traveller', language)}</option><option value="2">{translate('2 travellers', language)}</option><option value="3">{translate('3 travellers', language)}</option><option value="4">{translate('4 travellers', language)}</option></select></label><div className="inline-note">{translate('Estimated from', language)} <b>{money(tour.price, currency)}</b> {translate('per person', language)} · {translate('exact pricing confirmed by our team.', language)}</div></div>}
          {step === 2 && <div className="form-panel"><h2>{translate('Who’s coming along?', language)}</h2><p>{translate('Just the lead traveller for now. We’ll collect passport details securely later.', language)}</p><label>{translate('Full name as on passport', language)}<input name="name" autoComplete="name" required placeholder={translate('Your full name', language)} /></label><label>{translate('Email address', language)}<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label><label>{translate('Phone number', language)}<input name="phone" type="tel" autoComplete="tel" required placeholder="+92 300 0000000" /></label></div>}
          {step === 3 && <div className="form-panel"><h2>{translate('Make it extra special', language)}</h2><p>{translate('Choose anything you’d like us to include. No payment is taken here.', language)}</p>{['Visa assistance', 'Travel insurance', 'Airport pickup', 'Room upgrade'].map((item, i) => <label className="checkbox-row" key={item}><input type="checkbox" name={`addon-${i}`} value={item} />{translate(item, language)}<span>{translate(i === 0 ? 'Recommended' : 'Optional', language)}</span></label>)}</div>}
          {step === 4 && <div className="form-panel"><h2>{translate('Everything look right?', language)}</h2><p>{translate('Our team will confirm availability, final rates and details with you before payment.', language)}</p><div className="review-line"><span>{translate('Journey', language)}</span><b>{translate(tour.title, language)}</b></div><div className="review-line"><span>{translate('Duration', language)}</span><b>{translate(tour.duration, language)}</b></div><div className="review-line"><span>{translate('From / person', language)}</span><b>{money(tour.price, currency)}</b></div><label className="checkbox-row"><input required type="checkbox" />{translate('I agree to the', language)} <Link to="/terms">{translate('booking terms', language)}</Link> {translate('and', language)} <Link to="/privacy">{translate('privacy policy', language)}</Link>.</label></div>}
          {step === 5 && <div className="form-panel">
            <h2>{translate('Choose how to pay', language)}</h2>
            <p>{translate('Payment is manual; no monthly payment service is used.', language)}</p>
            {paymentOptionsError && <p className="form-error" role="alert">{paymentOptionsError}</p>}
            <label>{translate('Preferred payment method', language)}<select name="payment" required disabled={paymentOptions.length === 0}>{paymentOptions.map(option => <option key={option.id} value={option.id}>{translate(option.label, language)}</option>)}</select></label>
            {(() => {
              const selectedOption = paymentOptions.find(option => option.id === bookingFields.payment) || paymentOptions[0]
              if (!selectedOption) return <p className="inline-note">{translate('Payment options are unavailable. Please try again later.', language)}</p>
              const isTransfer = selectedOption.id !== 'advisor'
              return <div className="payment-instructions">
                <p className="inline-note">{translate('Only transfer after our advisor confirms your trip. Add the transaction reference if you have already paid.', language)}</p>
                <dl>{selectedOption.details.map(detail => <div key={detail.label}><dt>{translate(detail.label, language)}</dt><dd>{detail.value}</dd></div>)}</dl>
                {isTransfer && <label>{translate('Transaction reference (optional)', language)}<input name="paymentReference" maxLength={120} /></label>}
              </div>
            })()}
          </div>}
          <label className="checkbox-row whatsapp-consent"><input type="checkbox" name="whatsappOptIn" checked={bookingFields.whatsappOptIn === 'true'} onChange={e => setBookingFields(previous => ({ ...previous, whatsappOptIn: String(e.target.checked) }))} />{translate('I agree to receive booking updates on WhatsApp (optional).', language)}</label>
          <div className="form-navigation">{step > 1 && <button className="button button-outline" type="button" onClick={() => setStep(step - 1)}>{translate('Back', language)}</button>}<button className="button button-dark" type="submit" disabled={step === 5 && paymentOptions.length === 0}>{translate(step === 5 ? 'Request this booking' : 'Continue', language)} <ArrowRight size={16} /></button></div>
        </form>
      </>}
    </main>
  </>
}

function AuthPage({ register = false }: { register?: boolean }) {
  const { language } = useContext(LanguageContext)
  const navigate = useNavigate()
  const [error, setError] = useState('')
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const response = await fetch(`/api/auth/${register ? 'register' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not sign in')
      localStorage.setItem('safarnama-token', data.token)
      localStorage.setItem('safarnama-user', JSON.stringify(data.user))
      navigate('/account')
    } catch (err) { setError(err instanceof Error ? err.message : 'Account service is unavailable') }
  }
  const page = pageMap[register ? 'register' : 'login']
  return <><PageBanner page={page} /><main className="section auth-section"><form className="auth-card" onSubmit={submit}><h2>{translate(register ? 'Create your account' : 'Sign in to your account', language)}</h2><p>{translate(register ? 'Your saved places and bookings, all in one place.' : 'Good to have you back.', language)}</p>{register && <label>{translate('Your name', language)}<input name="name" autoComplete="name" required /></label>}<label>{translate('Email address', language)}<input name="email" type="email" autoComplete="email" required /></label><label>{translate('Password', language)}<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={8} required /></label>{error && <p className="form-error" role="alert">{translate(error, language)}</p>}<button className="button button-dark full-button" type="submit">{translate(register ? 'Create account' : 'Sign in', language)} <ArrowRight size={16} /></button><p className="auth-switch">{translate(register ? 'Already travelling with us?' : 'New to Safarnama?', language)} <Link to={register ? '/login' : '/register'}>{translate(register ? 'Sign in' : 'Create an account', language)}</Link></p><Link className="forgot-link" to="/password/reset">{translate('Forgot your password?', language)}</Link></form></main></>
}

function FormPage({ kind }: { kind: 'planner' | 'contact' | 'support' }) {
  const { language } = useContext(LanguageContext)
  const [step, setStep] = useState(1)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState<Record<string, string>>({})
  const draftRef = useRef(draft)
  useEffect(() => {
    draftRef.current = draft
  }, [draft])
  useEffect(() => {
    if (kind === 'planner') restoreFormValues(document.querySelector<HTMLFormElement>('form.form-card'), draftRef.current)
  }, [kind, step])
  const pageKey = kind === 'planner' ? 'plan-my-trip' : 'contact'
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (kind === 'planner' && step < 4) { setStep(step + 1); return }
    const form = new FormData(e.currentTarget)
    const values = { ...draft, ...Object.fromEntries(form.entries()) }
    try {
      const tripNotes = [values.interests, values.notes].filter(Boolean).join('\n')
      const response = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: kind, name: values.name, email: values.email, phone: values.phone, destination: values.destination, message: values.message || `Trip request: ${tripNotes || 'Custom journey'}`, whatsappOptIn: values.whatsappOptIn === 'true' || form.get('whatsappOptIn') === 'on' }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not send your request')
      setNotice(`${translate('Thank you. Your reference is', language)} ${data.reference}.${notificationFollowUp(data.notifications, language)}`)
      e.currentTarget.reset()
    } catch (err) { setNotice(err instanceof Error ? err.message : 'Service unavailable. Please try again.') }
  }
  return <>
    <PageBanner page={pageMap[pageKey]} />
    <main className="section form-page">
      <div className="form-aside">
        <span className="eyebrow">{translate(kind === 'planner' ? 'YOUR KIND OF TRIP' : 'A REAL PERSON WILL REPLY', language)}</span>
        <h2>{translate(kind === 'planner' ? 'We’ll make it feel like yours.' : 'Tell us what’s on your mind.', language)}</h2>
        <p>{translate(kind === 'planner' ? 'Share what you know so far. We’ll take it from there, no pressure and no cookie-cutter plans.' : 'Questions, ideas, a place you can’t stop thinking about — we’re listening.', language)}</p>
        <div className="aside-promise"><Check size={17} /> {translate('A travel advisor replies within 24 hours', language)}</div>
        <div className="aside-promise"><Check size={17} /> {translate('No obligation, just a helpful conversation', language)}</div>
      </div>
      <form className="form-card" onChange={e => {
        if (kind !== 'planner') return
        const target = e.target
        if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return
        if (target.name) setDraft(previous => ({ ...previous, [target.name]: target instanceof HTMLInputElement && target.type === 'checkbox' ? String(target.checked) : target.value }))
      }} onSubmit={submit}>
        {kind === 'planner' && <div className="mini-step">{language === 'English' ? `STEP ${step} OF 4` : language === 'Urdu' ? `مرحلہ ${step} از 4` : `الخطوة ${step} من 4`}</div>}
        {kind === 'planner' && step === 1 && <>
          <h3>{translate('Where would you like to go?', language)}</h3>
          <label>{translate('Destination(s)', language)}<input name="destination" placeholder={translate('Hunza, Istanbul, somewhere new…', language)} required /></label>
          <div className="field-row"><label>{translate('When are you thinking?', language)}<input name="date" type="month" /></label><label>{translate('How long?', language)}<select name="duration"><option value="Not sure yet">{translate('Not sure yet', language)}</option><option value="Long weekend">{translate('Long weekend', language)}</option><option value="About a week">{translate('About a week', language)}</option><option value="Two weeks or more">{translate('Two weeks or more', language)}</option></select></label></div>
        </>}
        {kind === 'planner' && step === 2 && <>
          <h3>{translate('Who’s coming?', language)}</h3>
          <label>{translate('Travellers', language)}<select name="travellers"><option value="2 adults">{translate('2 adults', language)}</option><option value="1 adult">{translate('1 adult', language)}</option><option value="2 adults, 1 child">{translate('2 adults, 1 child', language)}</option><option value="Family of four">{translate('Family of four', language)}</option><option value="Group of friends">{translate('Group of friends', language)}</option></select></label>
          <label>{translate('Anything we should know?', language)}<textarea name="notes" placeholder={translate('Children’s ages, accessibility needs, pace of travel…', language)} rows={4} /></label>
        </>}
        {kind === 'planner' && step === 3 && <>
          <h3>{translate('What does a great trip look like?', language)}</h3>
          <div className="field-row"><label>{translate('Approximate budget', language)}<select name="budget"><option>{translate('Help me work it out', language)}</option><option>Under PKR 150,000</option><option>PKR 150,000–350,000</option><option>PKR 350,000–700,000</option><option>PKR 700,000+</option></select></label><label>{translate('Stay style', language)}<select name="hotel"><option>{translate('Comfortable & welcoming', language)}</option><option>{translate('Simple and local', language)}</option><option>{translate('A little extra special', language)}</option></select></label></div>
          <label>{translate('Interests', language)}<input name="interests" placeholder={translate('Food, nature, culture, a little bit of everything…', language)} /></label>
          <label className="checkbox-row"><input type="checkbox" name="halal" />{translate('Halal meal options matter to me', language)}</label>
        </>}
        {(kind !== 'planner' || step === 4) && <>
          <h3>{translate(kind === 'planner' ? 'Where can we reach you?' : 'Send us a note', language)}</h3>
          <div className="field-row"><label>{translate('Your name', language)}<input name="name" required /></label><label>{translate('Email address', language)}<input name="email" type="email" required /></label></div>
          <label>{translate('Phone number', language)}<input name="phone" type="tel" placeholder="+92 300 0000000" /></label>
          {kind !== 'planner' && <><label>{translate('Destination you’re interested in', language)}<input name="destination" placeholder={translate('Optional', language)} /></label><label>{translate('Your message', language)}<textarea name="message" rows={4} required /></label></>}
        </>}
        <label className="checkbox-row whatsapp-consent"><input type="checkbox" name="whatsappOptIn" />{translate('I agree to receive updates about this request on WhatsApp (optional).', language)}</label>
        {notice && <p className="success-message" role="status">{notice}</p>}
        <div className="form-navigation">{kind === 'planner' && step > 1 && <button className="button button-outline" type="button" onClick={() => setStep(step - 1)}>{translate('Back', language)}</button>}<button className="button button-dark" type="submit">{translate(kind === 'planner' && step < 4 ? 'Next step' : 'Send my request', language)} <ArrowRight size={16} /></button></div>
      </form>
    </main>
  </>
}

function AdminPage() {
  const { currency } = useContext(CurrencyContext)
  const [token, setToken] = useState(localStorage.getItem('safarnama-token') || '')
  const [data, setData] = useState<{
    counts?: Record<string, number>
    bookings?: Array<{ reference: string; customer_name: string; package_title: string; status: string; total: number; payment_method: string; payment_reference: string; payment_status: string }>
    enquiries?: Array<{ id: number; reference: string; type: string; name: string; email: string; phone: string | null; destination: string | null; message: string | null; status: string; created_at: string }>
  } | null>(null)
  const [error, setError] = useState('')
  const [activeModule, setActiveModule] = useState('Dashboard')
  const [records, setRecords] = useState<Array<Record<string, string | number>>>([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [recordTitle, setRecordTitle] = useState('')
  const [recordDescription, setRecordDescription] = useState('')
  const [recordFields, setRecordFields] = useState<Record<string, string>>({})
  const [moduleError, setModuleError] = useState('')
  const fields = adminFields[activeModule] || []
  const filteredEnquiries = (data?.enquiries || []).filter(enquiry => `${enquiry.name} ${enquiry.email} ${enquiry.destination || ''} ${enquiry.message || ''}`.toLowerCase().includes(search.toLowerCase()))
  useEffect(() => {
    if (!token) return
    fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } }).then(async r => { const body = await r.json(); if (!r.ok) throw new Error(body.error); setData(body) }).catch(e => setError(e.message))
  }, [token])
  useEffect(() => {
    if (!token || activeModule === 'Dashboard' || activeModule === 'Bookings' || activeModule === 'Enquiries & leads') return
    const query = new URLSearchParams({ search })
    fetch(`/api/admin/modules/${encodeURIComponent(activeModule)}/items?${query}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async r => { const body = await r.json(); if (!r.ok) throw new Error(body.error); setRecords(body); setModuleError('') })
      .catch(e => setModuleError(e.message))
  }, [activeModule, search, token])
  async function saveRecord(e: React.FormEvent) {
    e.preventDefault()
    const record = { title: recordTitle.trim(), description: recordDescription.trim(), status: 'Active', ...recordFields }
    const url = editing
      ? `/api/admin/modules/${encodeURIComponent(activeModule)}/items/${editing}`
      : `/api/admin/modules/${encodeURIComponent(activeModule)}/items`
    try {
      const response = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(record) })
      const body = response.status === 204 ? null : await response.json()
      if (!response.ok) throw new Error(body?.error || 'Could not save this record.')
      setFormOpen(false); setEditing(null); setRecordTitle(''); setRecordDescription(''); setRecordFields({})
      setRecords(previous => editing ? previous.map(item => item.id === editing ? body : item) : [body, ...previous])
      setModuleError('')
    } catch (e) { setModuleError(e instanceof Error ? e.message : 'Could not save this record.') }
  }
  async function removeRecord(id: number) {
    try {
      const response = await fetch(`/api/admin/modules/${encodeURIComponent(activeModule)}/items/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) throw new Error('Could not archive this record.')
      setRecords(previous => previous.filter(item => item.id !== id))
    } catch (e) { setModuleError(e instanceof Error ? e.message : 'Could not archive this record.') }
  }
  async function exportRecords() {
    try {
      const response = await fetch(`/api/admin/modules/${encodeURIComponent(activeModule)}/export.csv`, { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) throw new Error('Could not export this module.')
      const blob = await response.blob()
      const href = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = href; link.download = `${activeModule.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}.csv`; link.click()
      URL.revokeObjectURL(href)
    } catch (e) { setModuleError(e instanceof Error ? e.message : 'Could not export this module.') }
  }
  async function updateBookingStatus(reference: string, status: string) {
    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(reference)}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not update booking status.')
      setData(previous => previous ? { ...previous, bookings: previous.bookings?.map(item => item.reference === reference ? { ...item, status: body.status } : item) } : previous)
    } catch (e) { setModuleError(e instanceof Error ? e.message : 'Could not update booking status.') }
  }
  async function updatePaymentStatus(reference: string, paymentStatus: string) {
    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(reference)}/payment`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not update payment status.')
      setData(previous => previous ? { ...previous, bookings: previous.bookings?.map(item => item.reference === reference ? { ...item, payment_status: body.paymentStatus } : item) } : previous)
    } catch (e) { setModuleError(e instanceof Error ? e.message : 'Could not update payment status.') }
  }
  async function updateEnquiryStatus(id: number, status: string) {
    try {
      const response = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not update enquiry status.')
      setData(previous => previous ? { ...previous, enquiries: previous.enquiries?.map(item => item.id === id ? { ...item, status: body.status } : item) } : previous)
    } catch (e) { setModuleError(e instanceof Error ? e.message : 'Could not update enquiry status.') }
  }
  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    setError('')
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not sign in.')
      localStorage.setItem('safarnama-token', body.token); setToken(body.token)
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not sign in.') }
  }
  if (!token || error) return <><PageBanner page={{ title: 'The team’s workspace', eyebrow: 'STAFF AREA', intro: 'Sign in with your admin account to manage the Safarnama experience.' }} /><main className="section auth-section"><form className="auth-card" onSubmit={signIn}><h2>Admin sign in</h2><label>Staff email<input name="email" type="email" required /></label><label>Password<input name="password" type="password" required /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark full-button">Open dashboard <ArrowRight size={16} /></button></form></main></>
  return <>
    <PageBanner page={{ title: 'Good morning, team.', eyebrow: 'ADMIN OVERVIEW', intro: 'A clear view of today’s bookings, enquiries and upcoming journeys.' }} />
    <main className="section admin-layout">
      <aside className="admin-sidebar"><b>WORKSPACE</b>{adminModules.map((name, i) => <button key={name} className={activeModule === name ? 'active' : ''} onClick={() => { setActiveModule(name); setSearch(''); setFormOpen(false) }}>{name}<span>{String(i + 1).padStart(2, '0')}</span></button>)}</aside>
      <div className="admin-main">
        <div className="admin-metrics">{[['Bookings', data?.counts?.bookings ?? 0], ['New enquiries', data?.counts?.enquiries ?? 0], ['Customers', data?.counts?.customers ?? 0], ['Tour packages', tours.length]].map(([label, n]) => <div key={label}><span>{label}</span><b>{n}</b><small>Updated just now</small></div>)}</div>
        {activeModule === 'Dashboard' || activeModule === 'Bookings' ? <div className="admin-table">
          <div className="table-heading"><div><span className="eyebrow">{activeModule === 'Dashboard' ? 'THE LATEST' : 'BOOKING MANAGEMENT'}</span><h2>{activeModule === 'Dashboard' ? 'Recent booking requests' : 'Bookings'}</h2></div><button onClick={() => { localStorage.removeItem('safarnama-token'); localStorage.removeItem('safarnama-user'); setToken('') }}>Sign out</button></div>
          {moduleError && <p className="form-error" role="alert">{moduleError}</p>}
          {(data?.bookings || []).length === 0 ? <p className="empty-state">No booking requests yet. They’ll show up here when a traveller gets in touch.</p> : <div className="table-scroll"><table><thead><tr><th>Reference</th><th>Traveller</th><th>Journey</th><th>Booking status</th><th>Payment method</th><th>Transaction reference</th><th>Payment status</th><th>Total</th></tr></thead><tbody>{data?.bookings?.map(b => <tr key={b.reference}><td>{b.reference}</td><td>{b.customer_name}</td><td>{b.package_title}</td><td><select aria-label={`Booking status ${b.reference}`} value={b.status} onChange={e => updateBookingStatus(b.reference, e.target.value)}>{['Pending', 'Confirmed', 'Cancelled', 'Completed'].map(status => <option key={status}>{status}</option>)}</select></td><td>{b.payment_method}</td><td>{b.payment_reference || '—'}</td><td><select aria-label={`Payment status ${b.reference}`} value={b.payment_status} onChange={e => updatePaymentStatus(b.reference, e.target.value)}>{['Awaiting payment', 'Pending verification', 'Verified', 'Rejected'].map(status => <option key={status}>{status}</option>)}</select></td><td>{money(b.total, currency)}</td></tr>)}</tbody></table></div>}
        </div> : activeModule === 'Enquiries & leads' ? <div className="admin-table">
          <div className="table-heading"><div><span className="eyebrow">CUSTOMER MESSAGES</span><h2>Enquiries & leads</h2><p>Review and update requests sent from the website.</p></div><div className="admin-actions"><button onClick={exportRecords}>Export CSV</button><button onClick={() => { localStorage.removeItem('safarnama-token'); localStorage.removeItem('safarnama-user'); setToken('') }}>Sign out</button></div></div>
          <label className="search-field admin-search"><Search size={16} /><input placeholder="Search enquiries" value={search} onChange={e => setSearch(e.target.value)} /></label>
          {moduleError && <p className="form-error" role="alert">{moduleError}</p>}
          {filteredEnquiries.length === 0 ? <p className="empty-state">No enquiries match this search.</p> : <div className="table-scroll"><table><thead><tr><th>Reference</th><th>Traveller</th><th>Contact</th><th>Destination</th><th>Message</th><th>Status</th></tr></thead><tbody>{filteredEnquiries.map(item => <tr key={item.id}><td>{item.reference}</td><td>{item.name}<small>{item.type} · {item.created_at}</small></td><td>{item.email}<small>{item.phone || '—'}</small></td><td>{item.destination || '—'}</td><td>{item.message || '—'}</td><td><select aria-label={`Enquiry status ${item.reference}`} value={item.status} onChange={e => updateEnquiryStatus(item.id, e.target.value)}>{['New', 'Contacted', 'Qualified', 'Closed'].map(status => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>}
        </div> : <div className="admin-table">
          <div className="table-heading"><div><span className="eyebrow">ADMIN MODULE</span><h2>{activeModule}</h2><p>Search, create, update, archive, or export module records.</p></div><div className="admin-actions"><button onClick={exportRecords}>Export CSV</button><button className="button button-dark" onClick={() => { setEditing(null); setRecordTitle(''); setRecordDescription(''); setRecordFields({}); setFormOpen(!formOpen) }}>Add record <span>+</span></button></div></div>
          <label className="search-field admin-search"><Search size={16} /><input placeholder={`Search ${activeModule.toLowerCase()}`} value={search} onChange={e => setSearch(e.target.value)} /></label>
          {moduleError && <p className="form-error" role="alert">{moduleError}</p>}
          {formOpen && <form className="admin-record-form" onSubmit={saveRecord}>
            <label>Record title<input required value={recordTitle} onChange={e => setRecordTitle(e.target.value)} /></label>
            <label>Description / notes<textarea rows={2} value={recordDescription} onChange={e => setRecordDescription(e.target.value)} /></label>
            {fields.map(field => <label key={field}>{adminFieldLabel(field)}{field === 'template' || field === 'translation' || field === 'notes' || field === 'intro' ? <textarea rows={3} value={recordFields[field] || ''} onChange={e => setRecordFields(previous => ({ ...previous, [field]: e.target.value }))} /> : <input type={/email/i.test(field) ? 'email' : /(price|rating|capacity|seats|percent|limit|rate|amount)/i.test(field) ? 'number' : /(date|At$)/.test(field) ? 'date' : /(url|image)/i.test(field) ? 'url' : 'text'} value={recordFields[field] || ''} onChange={e => setRecordFields(previous => ({ ...previous, [field]: e.target.value }))} />}</label>)}
            <div><button className="button button-dark">{editing ? 'Save changes' : 'Create record'}</button><button className="button button-outline" type="button" onClick={() => setFormOpen(false)}>Cancel</button></div>
          </form>}
          {records.length === 0 ? <p className="empty-state">No records yet. Add one to get started.</p> : <div className="table-scroll"><table><thead><tr><th>Title</th><th>Description / notes</th>{fields.map(field => <th key={field}>{adminFieldLabel(field)}</th>)}<th>Status</th><th>Actions</th></tr></thead><tbody>{records.map(item => <tr key={item.id}><td>{item.title || `Record ${item.id}`}</td><td>{item.description || '—'}</td>{fields.map(field => <td key={field}>{item[field] || '—'}</td>)}<td><span className="status-tag">{item.status || 'Active'}</span></td><td><div className="row-actions"><button onClick={() => { setEditing(Number(item.id)); setRecordTitle(String(item.title || '')); setRecordDescription(String(item.description || '')); setRecordFields(Object.fromEntries(fields.map(field => [field, String(item[field] || '')]))); setFormOpen(true) }}>Edit</button><button onClick={() => removeRecord(Number(item.id))}>Archive</button></div></td></tr>)}</tbody></table></div>}
        </div>}
        <div className="admin-modules"><h2>20 modules in your workspace</h2><div>{adminModules.slice(1).map((name, i) => <button key={name} onClick={() => { setActiveModule(name); setSearch(''); setFormOpen(false) }}><span className="module-index">{String(i + 1).padStart(2, '0')}</span>{name}<ArrowUpRight size={15} /></button>)}</div></div>
      </div>
    </main>
  </>
}

function AccountPage({ pageKey }: { pageKey: string }) {
  const { language } = useContext(LanguageContext)
  const page = pageMap[pageKey] || pageMap.account
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('safarnama-user') || 'null') as { name?: string; email?: string } | null } catch { return null } })
  const saved = tours.filter(t => (JSON.parse(localStorage.getItem('safarnama-wishlist') || '[]') as string[]).includes(t.slug))
  const [bookings, setBookings] = useState<Array<{ reference: string; package_title: string; status: string; date: string; payment_method: string; payment_reference: string; payment_status: string }>>([])
  useEffect(() => { const token = localStorage.getItem('safarnama-token'); if (token) fetch('/api/account/bookings', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.ok ? r.json() : []).then(setBookings).catch(() => setBookings([])) }, [])
  return <><PageBanner page={page} /><main className="section account-layout"><aside className="account-sidebar"><div className="avatar">{(user?.name || 'T').slice(0, 1).toUpperCase()}</div><b>{user?.name || translate('Traveller', language)}</b><small>{user?.email || translate('Sign in to view your account', language)}</small>{[['Overview', '/account'], ['My bookings', '/account/bookings'], ['Wishlist', '/account/wishlist'], ['Profile & documents', '/account/profile'], ['Support', '/account/support']].map(([name, path]) => <Link className={pageKey === path.slice(1) ? 'active' : ''} key={path} to={path}>{translate(name, language)}<ArrowRight size={15} /></Link>)}</aside><section className="account-content"><span className="eyebrow">{translate(page.eyebrow, language)}</span><h2>{translate(page.title, language)}</h2>{pageKey === 'account/wishlist' ? saved.length ? <TourCollection tours={saved} /> : <div className="empty-state"><Heart /><h3>{translate('Your next favourite is out there', language)}</h3><p>{translate('Save journeys you love and they’ll find their way here.', language)}</p><Link className="button button-dark" to="/tours">{translate('Explore journeys', language)} <ArrowUpRight size={16} /></Link></div> : pageKey === 'account/bookings' ? bookings.length ? <div className="booking-list">{bookings.map(b => <div key={b.reference}><span className="status-tag">{translate(b.status, language)}</span><h3>{translate(b.package_title, language)}</h3><p>{translate('Reference', language)} {b.reference} · {b.date}</p><p>{translate('Payment method', language)}: {translate(paymentMethodLabel(b.payment_method), language)} · {translate('Payment status', language)}: {translate(b.payment_status, language)}</p>{b.payment_reference && <p>{translate('Transaction reference (optional)', language)}: {b.payment_reference}</p>}</div>)}</div> : <div className="empty-state"><Plane /><h3>{translate('Your journey starts here', language)}</h3><p>{translate('There are no bookings yet. Find a place that feels like you.', language)}</p><Link className="button button-dark" to="/tours">{translate('Browse journeys', language)} <ArrowUpRight size={16} /></Link></div> : pageKey === 'account/profile' ? <ProfileForm onSaved={profile => setUser(profile)} /> : pageKey === 'account/support' ? <FormPage kind="support" /> : <div className="account-welcome"><div className="next-trip"><span className="eyebrow">{translate('YOUR NEXT JOURNEY', language)}</span><h3>{translate('Somewhere wonderful is waiting.', language)}</h3><p>{translate('Start exploring a little closer to your next adventure.', language)}</p><Link className="button button-light" to="/tours">{translate('Find your next trip', language)} <ArrowUpRight size={16} /></Link></div><div className="account-shortcuts"><Link to="/account/bookings"><b>{bookings.length}</b><span>{translate('Booking requests', language)}</span></Link><Link to="/account/wishlist"><b>{saved.length}</b><span>{translate('Saved journeys', language)}</span></Link></div></div>}</section></main></>
}
function ProfileForm({ onSaved }: { onSaved: (profile: { name: string; email: string }) => void }) {
  const { language } = useContext(LanguageContext)
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', address: '' })
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('safarnama-token')))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const token = localStorage.getItem('safarnama-token')
  useEffect(() => {
    if (!token) return
    fetch('/api/account/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(async response => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.error || 'Could not load your profile.')
        setProfile(body)
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Could not load your profile.'))
      .finally(() => setLoading(false))
  }, [token])
  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSaved(false)
    try {
      const response = await fetch('/api/account/profile', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profile.name, phone: profile.phone, address: profile.address }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not save your profile.')
      setProfile(body)
      localStorage.setItem('safarnama-user', JSON.stringify({ name: body.name, email: body.email }))
      onSaved({ name: body.name, email: body.email })
      setSaved(true)
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save your profile.') }
  }
  if (!token) return <div className="empty-state"><h3>{translate('Sign in to manage your details', language)}</h3><Link className="button button-dark" to="/login">{translate('Sign in', language)} <ArrowRight size={16} /></Link></div>
  if (loading) return <p role="status">{translate('Loading your profile…', language)}</p>
  return <form className="profile-form" onSubmit={saveProfile}>
    <label>{translate('Full name', language)}<input required minLength={2} maxLength={100} value={profile.name} onChange={e => setProfile(previous => ({ ...previous, name: e.target.value }))} /></label>
    <label>{translate('Email address', language)}<input type="email" value={profile.email} readOnly /></label>
    <label>{translate('Phone number', language)}<input type="tel" maxLength={40} value={profile.phone} onChange={e => setProfile(previous => ({ ...previous, phone: e.target.value }))} /></label>
    <label>{translate('Address', language)}<input maxLength={300} value={profile.address} onChange={e => setProfile(previous => ({ ...previous, address: e.target.value }))} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    {saved && <p className="success-message" role="status">{translate('Your profile details have been saved.', language)}</p>}
    <button className="button button-dark">{translate('Save changes', language)} <Check size={16} /></button>
  </form>
}

function GenericPage({ pageKey }: { pageKey: string }) {
  const { language } = useContext(LanguageContext)
  const page = pageMap[pageKey] || { title: pageKey, eyebrow: 'SAFARNAMA TOURS', intro: 'Thoughtful travel, made personal.', image: photos.mountain }
  const [query, setQuery] = useState('')
  const faqs = [['How do I book a tour?', 'Choose a journey and departure date, then send a booking request. Our travel team confirms details and availability with you before arranging payment.'], ['Can you customise a trip?', 'Absolutely. Tell us where you want to go, your timing and what matters to you. We’ll put together a plan around your needs.'], ['What payment methods can I use?', 'Payment is arranged directly with your travel advisor after your booking is confirmed. Card details are never collected on this site.'], ['Do you help with visas?', 'We can guide you through the document checklist and connect you with visa assistance where available. Entry rules can change.'], ['What if I need to cancel?', 'Please contact our team as soon as possible. The applicable terms depend on the tour and how close it is to departure.']]
  const filteredFaq = faqs.filter(([q, a]) => `${translate(q, language)} ${translate(a, language)}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageBanner page={page} /><main className="section generic-section">{pageKey === 'faq' && <label className="search-field faq-search"><Search size={18} /><input placeholder={translate('Search common questions', language)} value={query} onChange={e => setQuery(e.target.value)} /></label>}{pageKey === 'guides' ? <><div className="guide-grid">{[['Adeel Khan','Hunza & Skardu','English · Urdu'],['Sara Ahmed','Istanbul','English · Turkish'],['Hassan Ali','Northern Pakistan','Urdu · English'],['Mariam Noor','Dubai & Abu Dhabi','English · Arabic']].map(([name, place, langs], i) => <article className="guide-card" key={name}><div style={{ backgroundImage: `url("${[photos.hunza, photos.turkey, photos.skardu, photos.dubai][i]}")` }} /><h3>{name}</h3><p>{translate(place, language)} · {translate(langs, language)}</p><span>★★★★★ &nbsp; 4.9</span></article>)}</div><div className="help-strip"><div><span className="eyebrow">{translate('LOVE SHOWING PEOPLE AROUND?', language)}</span><h3>{translate('Come travel with us as a guide.', language)}</h3></div><Link className="button button-light" to="/contact">{translate('Get in touch', language)} <ArrowUpRight size={16} /></Link></div></> : pageKey === 'blog' ? <BlogGrid /> : pageKey === 'gallery' ? <GalleryGrid /> : pageKey === 'reviews' ? <ReviewsPage /> : pageKey === 'faq' ? <FaqList entries={filteredFaq} /> : pageKey === 'visa-info' ? <VisaInfo /> : pageKey === 'about' ? <AboutContent /> : pageKey === 'contact' ? <ContactContent /> : ['terms', 'privacy', 'refund-policy', 'password/reset'].includes(pageKey) ? <PolicyContent pageKey={pageKey} /> : <ToursPage />}</main></>
}
function FaqList({ entries }: { entries: string[][] }) { const { language } = useContext(LanguageContext); const [selected, setSelected] = useState(0); return <div className="faq-list">{entries.map(([q, a], i) => <article key={q}><button onClick={() => setSelected(selected === i ? -1 : i)}>{translate(q, language)}<ChevronDown className={selected === i ? 'rotated' : ''} /></button>{selected === i && <p>{translate(a, language)}</p>}</article>)}{entries.length === 0 && <p>{translate('No questions match that search.', language)}</p>}</div> }
function AboutContent() { const { language } = useContext(LanguageContext); const t = (value: string) => translate(value, language); return <><div className="about-story"><div className="detail-photo" style={{ backgroundImage: `url("${photos.hunza}")` }} /><div><span className="eyebrow">{t('A LITTLE ABOUT US')}</span><h2>{t('We believe the world feels smaller when you travel well.')}</h2><p>{t('Safarnama means travelogue — the stories we gather, the people we meet and the places that stay with us. We’re a Pakistan-based team creating thoughtful journeys for curious travellers.')}</p><p>{t('From the first conversation to the last goodbye, we look after the details so you can be right where you are.')}</p><Link to="/plan-my-trip" className="button button-dark">{t('Let’s plan something')} <ArrowUpRight size={16} /></Link></div></div><div className="process-grid"><div className="process-item"><span>01</span><h3>{t('Care comes first')}</h3><p>{t('Good hospitality should feel like a friend who knows the way.')}</p></div><div className="process-item"><span>02</span><h3>{t('Local makes it real')}</h3><p>{t('We go beyond the obvious and listen to people who call a place home.')}</p></div><div className="process-item"><span>03</span><h3>{t('Travel at your pace')}</h3><p>{t('Room for a slow morning, a long lunch and a happy detour.')}</p></div></div></> }
function ContactContent() { const { language } = useContext(LanguageContext); const t = (value: string) => translate(value, language); return <><FormPage kind="contact" /><div className="office-row"><div><span className="eyebrow">{t('ISLAMABAD · HEAD OFFICE')}</span><h3>{t('Blue Area, Islamabad')}</h3><p>{t('Office 12, 2nd Floor, Business Plaza')}</p><a href="tel:+923001234567">+92 300 1234567</a></div><div><span className="eyebrow">{t('LAHORE')}</span><h3>{t('Gulberg III, Lahore')}</h3><p>{t('Monday – Saturday · 10:00–19:00 PKT')}</p><a href="mailto:info@safarnamatours.pk">info@safarnamatours.pk</a></div><div><span className="eyebrow">{t('KARACHI')}</span><h3>{t('Clifton Block 5, Karachi')}</h3><p>{t('Monday – Saturday · 10:00–19:00 PKT')}</p><a href="mailto:info@safarnamatours.pk">info@safarnamatours.pk</a></div></div></> }
function PolicyContent({ pageKey }: { pageKey: string }) { const { language } = useContext(LanguageContext); const t = (value: string) => translate(value, language); const titles: Record<string, string> = { terms: 'Booking with Safarnama', privacy: 'Information we collect', 'refund-policy': 'Changes and cancellations', 'password/reset': 'Reset your password' }; if (pageKey === 'password/reset') return <PasswordReset />; return <article className="policy-copy"><h2>{t(titles[pageKey] || 'Travel information')}</h2><p>{t('We want you to know what to expect before you travel. The details of each journey, including inclusions, dates, pricing and applicable terms, are confirmed with you before a booking is finalised.')}</p><h3>{t('Clear information, thoughtful service')}</h3><p>{t('Contact our team if you have any questions about a specific package or your personal information. We will explain relevant details in plain language and help you make an informed decision.')}</p><h3>{t('Personal information and your choices')}</h3><p>{t('We use the details you provide to respond to enquiries, organise travel and provide customer support. We do not collect payment-card details on this website. You can contact us to request an update to your information.')}</p><h3>{t('Changes to this information')}</h3><p>{t('Travel requirements and business policies may change. The specific terms shared with you for a confirmed booking will apply to that journey.')}</p><Link to="/contact" className="text-link">{t('Questions? Talk to our team')} <ArrowRight size={16} /></Link></article> }
function PasswordReset() { const { language } = useContext(LanguageContext); const [msg, setMsg] = useState(''); return <form className="auth-card" onSubmit={e => { e.preventDefault(); setMsg('If an account exists for this email, reset instructions will be sent.') }}><h2>{translate('Reset your password', language)}</h2><label>{translate('Email address', language)}<input type="email" required /></label><button className="button button-dark full-button">{translate('Send reset link', language)} <ArrowRight size={16} /></button>{msg && <p role="status">{translate(msg, language)}</p>}</form> }
function VisaInfo() { const { language } = useContext(LanguageContext); const t = (value: string) => translate(value, language); const rows = [['Türkiye','e-Visa / visa options','Passport, photo, application details'],['United Arab Emirates','Visa required','Passport, photo, confirmed travel details'],['Malaysia','Check current entry rules','Passport, return ticket, accommodation'],['Azerbaijan','e-Visa','Passport, photo, application details'],['Switzerland','Schengen visa','Passport, application, itinerary, supporting documents']]; return <><div className="inline-note">{t('Visa and entry rules change frequently. This information is a starting point only and is not legal advice. Always confirm current requirements with the relevant embassy before booking.')}</div><div className="visa-table"><div className="visa-row visa-head"><span>{t('Destination')}</span><span>{t('General guidance')}</span><span>{t('Common documents')}</span></div>{rows.map(row => <div className="visa-row" key={row[0]}>{row.map(col => <span key={col}>{t(col)}</span>)}</div>)}</div><Link className="button button-dark" to="/contact">{t('Ask for visa assistance')} <ArrowUpRight size={16} /></Link></> }
function BlogGrid() { const { language } = useContext(LanguageContext); const t = (value: string) => translate(value, language); const posts = [['A first-timer’s guide to Hunza','Slow mornings, mountain roads and the little things to know before you go.',photos.hunza,'NORTH PAKISTAN · 6 MIN READ'],['The best of Istanbul, one neighbourhood at a time','A city of layers, where the best plan is often to wander.',photos.turkey,'TÜRKIYE · 5 MIN READ'],['Packing light for a week away','A thoughtful packing list that leaves room for the things you bring home.',photos.mountain,'TRAVEL NOTES · 4 MIN READ']]; return <div className="blog-grid">{posts.map(([title, excerpt, image, meta]) => <article className="blog-card" key={title}><div style={{ backgroundImage: `url("${image}")` }} /><span className="eyebrow">{t(meta)}</span><h3>{t(title)}</h3><p>{t(excerpt)}</p><Link to="/blog/travel-notes" className="text-link">{t('Read the story')} <ArrowRight size={15} /></Link></article>)}</div> }
function GalleryGrid() { const { language } = useContext(LanguageContext); return <div className="gallery-grid">{[photos.hunza, photos.turkey, photos.maldives, photos.skardu, photos.mountain, photos.dubai, photos.thailand, photos.switzerland].map((image, i) => <button key={image} className={`gallery-image gallery-${i}`} style={{ backgroundImage: `url("${image}")` }} aria-label={`${translate('Travel photograph', language)} ${i + 1}`} />)}</div> }
function ReviewsPage() { const { language } = useContext(LanguageContext); const reviews = [['Ayesha K.','Turkey, 7 days','Everything was arranged perfectly, from visa to halal meals. Our guide made the trip special for the kids.'],['Usman & Hira','Maldives honeymoon','Smooth payments in instalments and a very responsive team on WhatsApp.'],['Bilal R.','Hunza & Skardu','Great value, comfortable hotels and a guide who knew every road and story.']]; return <><div className="review-score"><b>4.9</b><span>★★★★★<small>{translate('Based on traveller feedback', language)}</small></span></div><div className="review-grid">{reviews.map(([name, trip, quote]) => <article key={name}><div>★★★★★</div><blockquote>“{translate(quote, language)}”</blockquote><b>{name}</b><small>{translate(trip, language)}</small></article>)}</div></> }

function BlogPost() { const { language } = useContext(LanguageContext); const { slug } = useParams(); const t = (value: string) => translate(value, language); const title = slug ? slug.replaceAll('-', ' ') : 'A good day on the road'; return <><PageBanner page={{ title, eyebrow: 'FIELD NOTES · 6 MIN READ', intro: 'A few things we learned along the way — and hope you find useful.', image: photos.hunza }} /><main className="section policy-copy"><p className="eyebrow">{t('WORDS FROM THE SAFARNAMA TEAM · OCTOBER 2026')}</p><h2>{t('Take the scenic route. Then take your time.')}</h2><p>{t('There is a particular kind of quiet that finds you in the mountains. It comes somewhere after the last turn in the road, when the valley opens up and the day suddenly feels wider.')}</p><p>{t('Our favourite journeys leave space for those moments. Ask your guide about the place they grew up. Stop when the light catches the hillside. Make room for a cup of chai that turns into a conversation.')}</p><blockquote>“{t('The places that stay with us are usually the ones where we stopped rushing.')}”</blockquote><h3>{t('Before you set off')}</h3><p>{t('Pack layers, bring comfortable shoes and let someone know your travel plans. The best advice is often simple: ask questions, be curious and remember that a little flexibility goes a long way.')}</p><Link to="/tours" className="button button-dark">{t('Find your own journey')} <ArrowUpRight size={16} /></Link></main></> }

function NotFound() { const { language } = useContext(LanguageContext); return <><PageBanner page={{ title: 'A little off the map', eyebrow: '404 · WRONG TURN', intro: 'We can’t find that page, but we can help you find somewhere wonderful.', image: photos.mountain }} /><main className="section not-found"><Link className="button button-dark" to="/">{translate('Back to the beginning', language)} <ArrowUpRight size={16} /></Link><Link className="text-link" to="/tours">{translate('Explore all journeys', language)} <ArrowRight size={16} /></Link></main></> }
function BookingConfirmed() {
  const { id = '' } = useParams()
  const { language } = useContext(LanguageContext)
  const payment = paymentOptionFromState(useLocation().state)
  return <><PageBanner page={{ title: 'Your request is with us', eyebrow: 'BOOKING RECEIVED', intro: 'Thanks for starting your journey with Safarnama. Our team will be in touch to confirm the details.' }} /><main className="section confirmation-card"><span className="confirmation-icon"><Check /></span><h2>{translate('We’ll take it from here.', language)}</h2><p>{translate('Your reference:', language)} <b>{id}</b></p><p className="muted">{translate('This is a request confirmation, not a payment receipt. Our travel advisor will follow up with availability and secure payment options.', language)}</p>{payment && payment.id !== 'advisor' && <section className="payment-confirmation"><h3>{translate('Payment instructions', language)} · {translate(payment.label, language)}</h3><p>{translate('Only transfer after our advisor confirms your trip. Add the transaction reference if you have already paid.', language)}</p><dl>{payment.details.map(detail => <div key={detail.label}><dt>{translate(detail.label, language)}</dt><dd>{detail.value}</dd></div>)}</dl></section>}<Link className="button button-dark" to="/account/bookings">{translate('Go to my bookings', language)} <ArrowUpRight size={16} /></Link></main></>
}

function paymentOptionFromState(state: unknown): PaymentOption | null {
  if (!state || typeof state !== 'object' || !('payment' in state)) return null
  const result = state.payment
  if (!result || typeof result !== 'object' || !('method' in result)) return null
  const method = result.method
  if (!method || typeof method !== 'object' || !('id' in method) || !('label' in method) || !('details' in method)) return null
  if (typeof method.id !== 'string' || typeof method.label !== 'string' || !Array.isArray(method.details)) return null
  const details = method.details.filter((item): item is { label: string; value: string } =>
    Boolean(item && typeof item === 'object' && 'label' in item && 'value' in item && typeof item.label === 'string' && typeof item.value === 'string'))
  return { id: method.id, label: method.label, details }
}

function RoutedApp() {
  const location = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [location.pathname])
  const accountSegments = location.pathname.replace(/^\//, '').split('/')
  const accountKey = accountSegments.slice(0, 2).join('/')
  return <><Header /><Routes><Route path="/" element={<Home />} /><Route path="/explore" element={<ToursPage mode="destinations" />} /><Route path="/destinations/:slug" element={<DestinationDetail />} /><Route path="/tours" element={<ToursPage />} /><Route path="/tours/:slug" element={<TourDetail />} /><Route path="/book/:slug" element={<BookingPage />} /><Route path="/booking/confirmed/:id" element={<BookingConfirmed />} /><Route path="/login" element={<AuthPage />} /><Route path="/register" element={<AuthPage register />} /><Route path="/admin/*" element={<AdminPage />} /><Route path="/plan-my-trip" element={<FormPage kind="planner" />} /><Route path="/contact" element={<GenericPage pageKey="contact" />} /><Route path="/guides/:slug" element={<GenericPage pageKey="guides" />} /><Route path="/blog/:slug" element={<BlogPost />} /><Route path="/account/*" element={<AccountPage pageKey={accountKey} />} />{Object.keys(pageMap).filter(k => !['tours','explore','contact','guides','blog','plan-my-trip','account'].includes(k) && !k.startsWith('account/')).map(key => <Route key={key} path={`/${key}`} element={<GenericPage pageKey={key} />} />)}<Route path="/404" element={<NotFound />} /><Route path="*" element={<NotFound />} /></Routes><Footer /><WhatsApp /></>
}
export default function App() {
  const [currency, setCurrency] = useState(() => localStorage.getItem('safarnama-currency') || 'PKR')
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('safarnama-language')
    return saved === 'Urdu' || saved === 'Arabic' ? saved : 'English'
  })
  function changeCurrency(value: string) {
    setCurrency(value)
    localStorage.setItem('safarnama-currency', value)
  }
  function changeLanguage(value: Language) {
    setLanguage(value)
    localStorage.setItem('safarnama-language', value)
  }
  useEffect(() => {
    const rtl = language !== 'English'
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.documentElement.lang = language === 'Urdu' ? 'ur' : language === 'Arabic' ? 'ar' : 'en'
    document.body.classList.toggle('rtl', rtl)
  }, [language])
  return <LanguageContext.Provider value={{ language, setLanguage: changeLanguage }}><CurrencyContext.Provider value={{ currency, setCurrency: changeCurrency }}><BrowserRouter><RoutedApp /></BrowserRouter></CurrencyContext.Provider></LanguageContext.Provider>
}
