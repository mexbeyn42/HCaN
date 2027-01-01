package com.tkbilgin.rontgen.veri

/** Yonga kodunun piyasadaki adı ve üretim tekniği. Aynı kodu paylaşan modeller "/" ile yazılır; listede yoksa kod olduğu gibi gösterilir. */
data class Yonga(val ad: String, val nm: Int) {
    companion object {
        fun bul(ham: String): Yonga? = ham.uppercase().let { h -> LISTE.firstOrNull { it.first in h }?.second }

        private val LISTE = """
            SM8850|Snapdragon 8 Elite Gen 5|3
            SM8750|Snapdragon 8 Elite|3
            SM8735|Snapdragon 8s Gen 4|4
            SM8650|Snapdragon 8 Gen 3|4
            SM8635|Snapdragon 8s Gen 3|4
            SM8550|Snapdragon 8 Gen 2|4
            SM8475|Snapdragon 8+ Gen 1|4
            SM8450|Snapdragon 8 Gen 1|4
            SM8350|Snapdragon 888|5
            SM8250|Snapdragon 865 / 870|7
            SM8150|Snapdragon 855 / 860|7
            SDM845|Snapdragon 845|10
            SM7675|Snapdragon 7+ Gen 3|4
            SM7635|Snapdragon 7s Gen 3|4
            SM7550|Snapdragon 7 Gen 3|4
            SM7475|Snapdragon 7+ Gen 2|4
            SM7450|Snapdragon 7 Gen 1|4
            SM7435|Snapdragon 7s Gen 2|4
            SM7325|Snapdragon 778G / 782G|6
            SM7350|Snapdragon 780G|5
            SM7250|Snapdragon 765G / 768G|7
            SM7225|Snapdragon 750G|8
            SM7150|Snapdragon 730 / 732G|8
            SM7125|Snapdragon 720G|8
            SM6450|Snapdragon 6 Gen 1|4
            SM6375|Snapdragon 695|6
            SM6350|Snapdragon 690|8
            SM6225|Snapdragon 680 / 685|6
            SM6150|Snapdragon 675|11
            SM6125|Snapdragon 665|11
            SM6115|Snapdragon 662|11
            SM4450|Snapdragon 4 Gen 2|4
            SM4375|Snapdragon 4 Gen 1|6
            SM4350|Snapdragon 480|8
            MT6991|Dimensity 9400|3
            MT6989|Dimensity 9300|4
            MT6985|Dimensity 9200|4
            MT6983|Dimensity 9000|4
            MT6897|Dimensity 8300|4
            MT6896|Dimensity 8200|4
            MT6895|Dimensity 8100|5
            MT6893|Dimensity 1200 / 1300|6
            MT6891|Dimensity 1100|6
            MT6889|Dimensity 1000+|7
            MT6886|Dimensity 7200|4
            MT6878|Dimensity 7300|4
            MT6877|Dimensity 900 / 1080 / 7050|6
            MT6855|Dimensity 930 / 7020|6
            MT6835|Dimensity 6100+ / 6300|6
            MT6833|Dimensity 700 / 6020|7
            MT6853|Dimensity 720 / 800U|7
            MT6789|Helio G99|6
            MT6785|Helio G90T / G95|12
            MT6781|Helio G96|12
            MT6769|Helio G70 / G80 / G85|12
            MT6765|Helio P35 / G35|12
            S5E9955|Exynos 2500|3
            S5E9945|Exynos 2400|4
            S5E9925|Exynos 2200|4
            S5E8855|Exynos 1580|4
            S5E8845|Exynos 1480|4
            S5E8835|Exynos 1380|5
            S5E8825|Exynos 1280|5
            TENSOR G5|Google Tensor G5|3
            TENSOR G4|Google Tensor G4|4
            TENSOR G3|Google Tensor G3|4
            TENSOR G2|Google Tensor G2|5
        """.trimIndent().lines().map { l -> l.split('|').let { it[0] to Yonga(it[1], it[2].toInt()) } }
    }
}
