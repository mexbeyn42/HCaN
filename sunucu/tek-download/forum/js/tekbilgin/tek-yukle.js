// Tek Download: büyük dosyayı 8 MB'lık parçalarla yollar; bağlantı koparsa yalnız o parçayı yeniden dener.
XF.Element.extend("attachment-manager", {
	__backup: { getFlowOptions: "tekFlowOptions" },

	getFlowOptions() {
		XF.config.uploadMaxFilesize = 0 // parça sunucu sınırının altında; asıl sınırı ilk parçada sunucu denetler
		return Object.assign(this.tekFlowOptions(), {
			chunkSize: 8 * 1024 * 1024,
			maxChunkRetries: 8,
			chunkRetryInterval: 3000,
			permanentErrors: [400, 403, 404, 413, 415, 500, 501],
		})
	},
})
