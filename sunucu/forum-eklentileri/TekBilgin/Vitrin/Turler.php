<?php

namespace TekBilgin\Vitrin;

/** Sekme türleri ve bir sekmenin ayarlarının boş hâli */
class Turler
{
	/** tür => [hazır başlık, hazır simge, açıklama, gün ayarı kullanır mı] */
	const LISTE = [
		'yeni_konu' => ['Yeni konular', 'fa-comments', 'Son açılan konular', false],
		'yeni_mesaj' => ['Yeni mesajlar', 'fa-comment-dots', 'Son cevap yazılan konular', false],
		'one_cikan' => ['Öne çıkan', 'fa-star', 'Yöneticinin öne çıkardığı konular', false],
		'sabit' => ['Sabit', 'fa-thumbtack', 'Bölümlerin başına sabitlenen konular', false],
		'gundem' => ['Gündem', 'fa-fire', 'Son günlerde en çok okunan, cevap ve beğeni alan konular', true],
		'cok_okunan' => ['Çok okunan', 'fa-eye', 'En çok görüntülenen konular', true],
		'cok_mesaj' => ['Çok mesaj', 'fa-comment-lines', 'En çok cevap alan konular', true],
		'cok_tepki' => ['Çok tepki', 'fa-thumbs-up', 'İlk mesajı en çok beğenilen konular', true],
		'cok_indirilen' => ['Çok indirilen', 'fa-download', 'Dosyaları en çok indirilen konular', true],
		'cevapsiz' => ['Cevap bekleyen', 'fa-question-circle', 'Henüz cevap yazılmamış açık konular', false],
		'rastgele' => ['Arşivden', 'fa-random', 'Arşivden seçilen konular, her saat değişir', false],
		'takip' => ['Takip ettiklerim', 'fa-bell', 'Üyenin takip ettiği konular, yalnız üyelere çıkar', false],
		'benim' => ['Konularım', 'fa-user-edit', 'Üyenin kendi açtığı konular, yalnız üyelere çıkar', false],
		'uye_mesaj' => ['Aktif üyeler', 'fa-users', 'En çok mesaj yazan üyeler', false],
		'uye_tepki' => ['Sevilen üyeler', 'fa-heart', 'En çok beğenilen üyeler', false],
		'uye_ay' => ['Ayın üyeleri', 'fa-trophy', 'Son 30 günde en çok mesaj yazan üyeler', false],
		'uye_yeni' => ['Yeni üyeler', 'fa-user-plus', 'Son kayıt olan üyeler', false],
	];

	/** Üyeye göre değişen, saklanmayan ve ziyaretçiye çıkmayan türler */
	const KISISEL = ['takip', 'benim'];

	const AYAR = ['kapsam' => 'haric', 'bolum' => [], 'onek' => [], 'gun' => 0, 'adet' => 0, 'kim' => 'hepsi', 'kapali' => 0];
}
