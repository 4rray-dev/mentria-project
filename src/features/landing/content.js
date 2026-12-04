// Tanıtım sayfası metinleri (FE-23). Metni değiştirmek için yalnızca bu dosya düzenlenir.

export const NAV_LINKS = [
  { href: '#nasil-calisir', label: 'Nasıl çalışır' },
  { href: '#ozellikler', label: 'Özellikler' },
  { href: '#sss', label: 'SSS' },
  { href: '#demo', label: 'İletişim' },
]

export const STEPS = [
  {
    icon: 'building',
    title: 'Akademi kurulur',
    text: 'Akademini oluştur, logonu ve rengini ekle. Birkaç dakikada hazırsın.',
  },
  {
    icon: 'envelope',
    title: 'Kullanıcılar davet edilir',
    text: 'Mentor ve mentee’leri tek tek ya da toplu davetle platforma al.',
  },
  {
    icon: 'handshake',
    title: 'Mentor–mentee eşleşir',
    text: 'Mentee uygun mentoru bulup talep gönderir; gerekirse eşleşmeyi sen yaparsın.',
  },
  {
    icon: 'chart-increasing',
    title: 'İlerleme raporlanır',
    text: 'Görüşmeler, hedefler ve katılım tek ekranda; programın nasıl gittiğini görürsün.',
  },
]

export const FEATURES = [
  {
    icon: 'handshake',
    title: 'Eşleştirme',
    text: 'Uzmanlık alanı ve kontenjana göre mentor bulma, talep ve onay akışı, yönetici için manuel eşleşme.',
  },
  {
    icon: 'calendar',
    title: 'Görüşme planlama',
    text: 'Mentor müsaitliğini girer, mentee boş saati seçer. Çakışma olmaz, görüşme linki otomatik eklenir.',
  },
  {
    icon: 'chart-increasing',
    title: 'İlerleme takibi',
    text: 'Hedefler, adımlar ve görüşme notlarıyla her mentee’nin nereden nereye geldiği görünür.',
  },
  {
    icon: 'bar-chart',
    title: 'Raporlama',
    text: 'Tarih, mentor ve uzmanlık alanına göre filtrelenen görüşme, katılım ve hedef raporları.',
  },
]

export const FAQ = [
  {
    question: 'MENTRIA kimler için?',
    answer:
      'Mentorluk programı yürüten akademiler, bootcamp’ler ve eğitim kurumları için. Akademi yöneticisi programı yönetir; mentor ve mentee’ler kendi panellerini kullanır.',
  },
  {
    question: 'Mentor ve mentee nasıl eşleşiyor?',
    answer:
      'Mentee, akademideki mentorları uzmanlık alanına ve müsaitliğe göre inceleyip talep gönderir; mentor kabul edince eşleşme oluşur. Akademi yöneticisi kontenjanı uygun bir mentorla manuel eşleşme de yapabilir.',
  },
  {
    question: 'Görüşmeler nasıl planlanıyor?',
    answer:
      'Mentor haftalık müsait saatlerini ve görüşme süresini belirler. Mentee boş saatlerden birini seçer; dolu saatler seçilemez. İptal ve yeniden planlama da aynı ekrandan yapılır.',
  },
  {
    question: 'Hangi raporları alabilirim?',
    answer:
      'Toplam, tamamlanan, iptal edilen ve katılınmayan görüşmeler; katılım oranı, hedef tamamlama oranı ve ortalama görüşme değerlendirmesi. Hepsi tarih aralığı, mentor ve uzmanlık alanına göre filtrelenebilir.',
  },
  {
    question: 'Akademimizin verileri diğer akademilerden ayrı mı?',
    answer:
      'Evet. Her akademinin verisi ayrı tutulur ve kullanıcılar yalnızca kendi akademilerindeki, yetkili oldukları bilgileri görür.',
  },
  {
    question: 'Demo talebinden sonra ne oluyor?',
    answer:
      'Formu gönderdiğinde ekibimiz seninle iletişime geçer, akademinin ihtiyaçlarını dinler ve MENTRIA’yı canlı olarak gösterir.',
  },
]

export const ACADEMY_SIZES = [
  { value: '1-50', label: '1–50 mentee' },
  { value: '51-200', label: '51–200 mentee' },
  { value: '201-500', label: '201–500 mentee' },
  { value: '500+', label: '500’den fazla mentee' },
]
