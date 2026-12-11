'use strict';
// ===================== REPLİKLER (özgün, Türkçe mizah) =====================
var CONVOS=[
 ['Dolar kaç oldu?','Sorma, simit bile borsaya girdi.','Yakında simit fonu kurarız.'],
 ['Bizim oğlan yazılımcı oldu.','Maşallah! Bilgisayar tamir ediyor mu?','Yok, sadece kapatıp açıyor.'],
 ['Bu sokakta neden hep aynı beyaz kamyonet duruyor?','Sus, duyarlar.','Kim duyar?','...Belediye. Su sayacı okuyorlarmış, üç gündür.'],
 ['Akşam maç var, geliyor musun?','Hanım izin verirse.','Yani gelmiyorsun.'],
 ['Çay demlendi mi?','Demlendi de, ocakçı Hüseyin Abi yine siyaset konuşuyor.','O zaman iki çay daha.'],
 ['Kira yine arttı.','Ev sahibi "piyasa böyle" dedi.','Piyasa kim? Bir görsem.'],
 ['Komşunun kedisi bizim balkonda doğurmuş.','Hayırlı olsun, kaç tane?','Yedi. Hepsine isim lazım.','Birine Simit koy.'],
 ['Hava bugün nasıl olacak?','Meteoroloji "parçalı bulutlu" dedi.','Yani her şey olabilir.'],
 ['Duydun mu? Beton Bülent çarşıyı yıkıp AVM yapacakmış.','Bizim çay ocağını mı?','Rezidans diyorlar, havuzlu.','Havuzu ben mahallede görürüm, sel olunca.'],
 ['Dolmuşa bindim, şoför 3 kere şarkı değiştirdi.','Arabesk mi?','Hepsi arabesk, sadece sanatçı değişti.'],
 ['Torun "TikTak" mı ne, onu öğretiyor bana.','Ne yapıyorsun orada?','Dans ediyorum, 3 beğeni aldım!'],
 ['Kardeşim, bu yol çalışması bitmeyecek mi?','Ben doğduğumdan beri var.','Bence yolu kazmayı seviyorlar.'],
 ['Pazardan domates aldım, kilosu servet.','Bahçeye ek bari.','Balkonda büyüttüm, iki tane çıktı. Çerçeveletiz.'],
 ['Sen de mi o kırmızı montlu adamı gördün?','Gördüm, yine bir arabaya atlayıp gitti.','Bu mahallede herkesin bir hikayesi var.'],
 ['Kahvede tavla oynayalım mı?','Oynarız ama zar atmak yok, hile yapıyorsun.','Zarsız tavla mı olur?'],
 ['Oğlum askerden döndü.','Maşallah, tebrik ederim!','Döndü ama hâlâ sabah 5te kalkıyor, hepimizi kaldırıyor.'],
 ['Belediye otobüsü yine gecikti.','Belki trafiktedir.','Bu saatte? Belki şoför çay içiyordur.'],
 ['Midyeci geçti mi?','Akşam gelir, gündüz utanıyor.'],
 ['Bu taksiciler niye hep acele ediyor?','Taksimetre koşuyor, onlar da koşuyor.'],
 ['Yağmur yağınca bizim sokak göl oluyor.','Belediyeye yazdın mı?','Yazdım, cevap gelene kadar balık tutuyorum.'],
 ['Kızım üniversiteyi kazandı!','Hayırlı olsun! Hangi bölüm?','Felsefe.','...Hayırlı olsun yine de.'],
 ['Bu kedi her gün buraya geliyor.','Adını koydun mu?','Müdür. Mahallenin asıl sahibi o.'],
 ['Sence bu şehirde çocuk niye yok?','Hepsi tablette.','Doğru, dışarı çıkmıyorlar.'],
 ['Akşam düğün var, konvoy geçecek.','Yine korna konseri.','Ben kulak tıkacı aldım, renkli.'],
 ['Annem yine "Kazak giy" dedi.','Hava 30 derece.','Anneler için hep kış.'],
 ['Komşu yine halı silkeliyor.','Sabahın yedisinde mi?','Halı erken kalkar.']
];
var BARK={
 idle:['Hayırlı işler.','Ne güzel gün değil mi?','Şu fiyatlara bak ya...','Annem aradı, kapattım, tekrar aradı.','Çaylar benden!','Bu sokakta ne arıyorsun?','Bir simit alsam mı?','Ah bu trafik...','Selamünaleyküm.','Kolay gelsin usta.'],
 good:['Bak bak, mahallenin yiğidi!','Abi sen olmasan bu mahalle n\'olurdu!','Kolay gelsin kahraman!','Ooo, bizim çocuk! Çay içer misin?','Allah razı olsun senden evlat.'],
 bad:['Bu yine o deli, uzak dur!','Polisi arayayım mı?','Çocuklar içeri girin!','Sen yine mi buradasın?','Bu mahallede barınamazsın!'],
 run:['Yavaş be!','Nereye böyle koşa koşa?','Maratona mı hazırlanıyorsun?','Yangın mı var?'],
 armed:['Silahı indir kardeşim!','Aman, o gerçek mi?','Bak ben bir şey görmedim ha!'],
 bump:['Önüne baksana!','Kör müsün kardeşim?','Pardon demek bedava!','Ayağıma bastın!'],
 horn:['Korna çalma be!','Kulağım gitti!','Duyduk, duyduk!','Sabır taşı çatlar!'],
 rain:['Yine mi yağmur!','Şemsiyemi evde unuttum!','Kardeşim bu ne biçim yağmur!'],
 night:['Bu saatte sokakta ne işin var?','Uykum kaçtı, yürüyorum.','Gece midye iyi gider.'],
 scream:['İmdaaat!','Anneciğim!','Koşun!','Yardım edin!','Ay ay ay!'],
 film:['Kayıttayım kardeşim!','Bu Cıvıl\'da patlar!','Yayındayız, yayındayız!','Abone olmayı unutmayın!','Videoya alıyorum!'],
 angry:['Sen kime vuruyorsun?!','Gel bakalım buraya!','Ben sana gösteririm!','Mahallemizde bunu yapamazsın!'],
 call:['Alo 155? Burada bir deli var!','Alo polis? Çabuk gelin!','Memur bey, yine o kırmızı montlu!'],
 calm:['Neyse, bana dokunmayan yılan...','Şehir hayatı işte.','Her gün aynı.'],
 meta:['Bu mahallede herkes birbirini tanır.','Dün de aynı saatte buradaydım.','Şu köşedeki fırın sabah beşte açılıyor.','Komşunun oğlu üniversiteyi kazanmış.'],
 tourist:['Merhaba! Ayasofya nerede?','Çok güzel şehir! Kebap nerede?','Teşekkür ederim... doğru mu söyledim?','Simit! Simit çok lezzetli!'],
 cat:['Pisi pisi!','Bak ne tatlı kedi!','Müdür yine buradaymış.'],
 talk_good:['Sen bizim mahallenin gururusun, bilesin.','Hüseyin Abi seni sordu, uğra çay ocağına.','Beton Bülent\'in adamları dolaşıyor, dikkat et.'],
 talk:['Ben buralıyım, otuz yıldır. Değişmeyen tek şey dolmuş şoförleri.','Akşam sahilde midye ye, tavsiyemdir.','Kapalı Çarşı\'da pazarlık yapmazsan ayıp olur.','Hastane? Şifa Hastanesi şu taraf, ama sakın hasta olma, kuyruk var.','Galerici Nuri\'ye sakın güvenme, kilometre geri sarar.','Duydum ki çarşı tarafında Kartallar çetesi dolaşıyormuş.','Gece köpeklerden uzak dur, motora düşmanlar.','Simitçi Cemal\'in simidi bir harika, tavsiye ederim.'],
 talk_bad:['Benimle konuşma, polisi ararım.','Senin yüzünden mahalle karıştı!','Git başımdan!']
};
var VENDOR_CALL={simit:['Simiiit! Taze sıcak simit!','Susamlı simit, gevrek simit!'],cay:['Çaaay! Taze demlendi!','Çay isteyen var mı?'],midye:['Midyeee! Limonlu midye!','Midye dolma, tanesi bir lira... şaka, beş lira!'],seyyar:['Domatesin kilosu bedava gibi! ...Değil tabii.','Karpuz! Kesip veriyorum!','Taze kiraz, dalından!']};

