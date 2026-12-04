# Çalışma Düzeni

## Kurallar

- `main` branch'ine doğrudan push atılamaz.
- Geliştirmeler `dev` branch'inden açılan feature branch'lerinde yapılır.
- Branch adı: `feature/fe-<numara>-<açıklama>` (örnek: `feature/fe-02-layout`)
- Görev bitince `dev` branch'ine Pull Request açılır.
- Bir görev, ön koşulundaki görev bitmeden başlamaz.

## Her görevde izlenecek adımlar

**1. Güncel dev'den yeni branch aç**

```bash
git checkout dev
git pull
git checkout -b feature/fe-02-veri-modeli
```

**2. Çalış, kontrol et**

```bash
npm run format
npm run lint
npm run dev
```

**3. Kaydet ve gönder**

```bash
git add .
git commit -m "fe-02: veri modeli eklendi"
git push -u origin feature/fe-02-veri-modeli
```

**4. Pull Request aç**

- GitHub'da **Compare & pull request** butonuna tıkla.
- **base: `dev`** ← compare: senin branch'in olduğundan emin ol.
- Açıklamadaki kontrol listesini doldur, `Closes #<issue numarası>` yaz.
- Bir ekip arkadaşı inceledikten sonra **Merge** edilir.

## Commit mesajı formatı

`fe-<numara>: <ne yapıldı>` — örnek: `fe-06: Button ve Input bileşenleri eklendi`
