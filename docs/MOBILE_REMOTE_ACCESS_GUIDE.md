# NUR FINANCE — CEP TELEFONUNDAN & UZAKTAN ERİŞİM REHBERİ
**Doküman Sürümü:** v1.0  
**Tarih:** 12 Kasım 2026 — 23:59 UTC  
**Hedef:** Evden, yoldan veya cep telefonundan (iOS / Android) NUR Terminal & TV yayınına erişim ve kontrol  

---

## 1. Hızlı Erişim Bağlantıları (Cep Telefonu Tarayıcısı)

Bilgisayarınızdaki Next.js sunucusu tüm ağ arayüzlerine (`0.0.0.0:3000`) açık şekilde dinlemektedir. Cep telefonunuzdan bağlanmak için:

### A. Ev Wi-Fi Ağı Üzerinden (Aynı Ağdayken)
Cep telefonunuz evdeki Wi-Fi ağına bağlıyken telefonunuzun Safari veya Chrome tarayıcısını açıp şu adreslere doğrudan girebilirsiniz:

- 📺 **Canlı TV Stüdyosu:**  
  `http://192.168.1.22:3000/tv`
- 💻 **Sovereign Terminal:**  
  `http://192.168.1.22:3000/terminal`
- 🌍 **3D Dünya Küresi:**  
  `http://192.168.1.22:3000/terminal?view=geopolitics`

### B. Mobil Veri (5G / 4G) & Dışarıdayken (Tailscale VPN)
Bilgisayarınızda aktif bir Tailscale VPN IP'si bulunmaktadır (`100.106.11.21`).  
Eğer cep telefonunuzda Tailscale yüklü ve aynı hesapla açıksa, dünyanın her yerinden mobil veriyle:

- 📺 **Canlı TV Stüdyosu:**  
  `http://100.106.11.21:3000/tv`
- 💻 **Sovereign Terminal:**  
  `http://100.106.11.21:3000/terminal`

---

## 2. Claude Code & Terminal'e Uzaktan Erişim

Cep telefonunuzdan buradaki kodları, git durumunu veya Claude Code oturumunu uzaktan yönetmek için:

### Yöntem A: Git & GitHub Üzerinden Takip
Tüm kodlar düzenli aralıklarla git commit'leriyle korunmaktadır.
- **GitHub Deposu:** `https://github.com/furkannur86-alt/nur-finance-antigravity`
- **Aktif Çalışma Dalı (Branch):** `claude/ide-project-completion-wlgbbk`
- Cep telefonunuzdaki GitHub mobil uygulamasından son commit'leri, değiştirilen dosyaları ve test loglarını anlık inceleyebilirsiniz.

### Yöntem B: Cep Telefonundan SSH (Termius / Blink Shell)
Cep telefonunuza ücretsiz **Termius** veya **JuiceSSH** uygulamasını yükleyerek bilgisayarınıza uzaktan terminal bağlantısı kurabilirsiniz:
- **IP:** `192.168.1.22` (Wi-Fi) veya `100.106.11.21` (Tailscale)
- **Kullanıcı:** `Windows 11`
- **Dizin:** `c:\Users\Windows 11\Desktop\nur-finance-antigravi`
- Bağlandıktan sonra:
  - `swarm-status` $\to$ Ajanların durumunu kontrol eder.
  - `git status` $\to$ Son kod durumunu gösterir.
  - `npx vitest run` $\to$ Tüm testleri cep telefonundan tetikler.

---

## 3. Otonom Arka Plan Görevleri

Siz dışarıdayken hiçbir şey beklemez:
1. `task-8987` Next.js sunucusunu 7/24 canlı tutar.
2. `task-8993` Swarm orkestratörünü her 60 saniyede bir otonom döngüde çalıştırır.
3. Antigravity alt ajanları video pipeline ve UI kodlamalarını paralel tamamlar.

