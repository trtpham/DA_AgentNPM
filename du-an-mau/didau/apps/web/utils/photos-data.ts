/** Sinh bằng quay/_anh/tai.py. Mỗi ảnh ghi đủ tác giả, giấy phép và trang gốc. */
export interface Photo { file: string; alt: string; artist: string; license: string; licenseUrl: string; page: string; focus?: number }
export const PHOTOS: Record<string, Photo[]> = {
  hagiang: [
    { file: 'hagiang-1', alt: "Đèo Mã Pí Lèng, Hà Giang", artist: "Hoach Le Dinh", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:M%C3%A3_P%C3%AD_L%C3%A8ng,_Vietnam.jpg" },
    { file: 'hagiang-2', alt: "Sông Nho Quế nhìn từ Mã Pí Lèng", artist: "Khánh Hmoong", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:M%C3%A3_P%C3%AD_L%C3%A8ng_by_Kh%C3%A1nh_Hmoong_20150107.jpg" },
    { file: 'hagiang-3', alt: "Hẻm Tu Sản trên sông Nho Quế", artist: "NKSTTSSHNVN", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:H%E1%BA%BBm_Tu_S%E1%BA%A3n_2-2022.jpg" },
  ],
  sapa: [
    { file: 'sapa-1', alt: "Cáp treo Fansipan bay qua ruộng bậc thang", artist: "Vivu Vietnam", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Fansipan_cable_car_aerial_view_terraced_rice_fields_Sa_Pa_Viet_Nam.jpg" },
    { file: 'sapa-2', alt: "Biển mây trên đỉnh Fansipan", artist: "Vivu Vietnam", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Fansipan_summit_spiritual_complex_bare_tree_sea_of_clouds_Sa_Pa_Vietnam.jpg" },
    { file: 'sapa-3', alt: "Ruộng bậc thang ở Tả Phìn, Sa Pa", artist: "Christophe95", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Rice_terraces_in_T%E1%BA%A3_Ph%C3%ACn_05.jpg" },
  ],
  halong: [
    { file: 'halong-1', alt: "Vịnh Hạ Long", artist: "cloud.shepherd", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Halong_Bay_(16122076919).jpg" },
    { file: 'halong-2', alt: "Tàu thăm vịnh Hạ Long", artist: "Thirunavukkarasye-Raveendran", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Deutsch_Vietnamurlaub_2395a_JM_25.JPG" },
  ],
  ninhbinh: [
    { file: 'ninhbinh-1', alt: "Tam Cốc nhìn từ trên cao, Ninh Bình", artist: "Preparetavalise.com", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Ninh_Binh_en_drone.jpg" },
    { file: 'ninhbinh-2', alt: "Sông Ngô Đồng giữa núi đá, Tam Cốc", artist: "Rod Waddington from Kergunyah, Australia", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Tam_Coc_(47778812521).jpg" },
    { file: 'ninhbinh-3', alt: "Bến thuyền Tam Cốc lúc chiều xuống", artist: "Jakub Hałun", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:Sunset_in_Ninh_H%E1%BA%A3i,_Ninh_Binh_province,_Vietnam,_20240202_1722_5405.jpg" },
  ],
  taxua: [
    { file: 'taxua-1', alt: "Đồi chè Mộc Châu, Sơn La", artist: "Linh Pham linharex", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:M%E1%BB%99c_Ch%C3%A2u_District,_Vietnam_(Unsplash).jpg" },
  ],
  bangioc: [
    { file: 'bangioc-1', alt: "Hồ Ba Bể, Bắc Kạn", artist: "Benjamin Smith", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Ba_Be_Lake_-_02.jpg" },
    { file: 'bangioc-2', alt: "Thuyền trên hồ Ba Bể", artist: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Scene_at_Ba_Be_Lake_-_Ba_Be_-_Vietnam_-_02_(48096781746).jpg" },
  ],
  hoian: [
    { file: 'hoian-1', alt: "Phố cổ Hội An", artist: "lumoplank", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Hoi_An,_Part_I_-_HoiAn10220.jpg" },
    { file: 'hoian-2', alt: "Mái ngói phố cổ Hội An", artist: "Steffen Schmitz (more photos)", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ancient_Town,_2020-01_CN-10.jpg" },
    { file: 'hoian-3', alt: "Một góc phố Hội An", artist: "Steffen Schmitz (more photos)", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ancient_Town,_2020-01_CN-05.jpg" },
  ],
  phongnha: [
    { file: 'phongnha-1', alt: "Phong Nha nhìn từ trên cao", artist: "Preparetavalise.com", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Phong_Nha_Drone.jpg" },
    { file: 'phongnha-2', alt: "Sông Son chảy trong hang Phong Nha", artist: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:S%C3%B4ng_Son_ch%E1%BA%A3y_trong_hang.jpg" },
  ],
  lyson: [
    { file: 'lyson-1', alt: "Bãi tắm đảo Bé, Lý Sơn", artist: "Đôi Ta Đi", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:B%C3%A3i_t%E1%BA%AFm_%C4%91%E1%BA%A3o_b%C3%A9_L%C3%BD_S%C6%A1n.jpg" },
    { file: 'lyson-2', alt: "Biển Lý Sơn", artist: "minhphuc_99kdd", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:Ly_Son_Islands_(15004072582).jpg" },
  ],
  gandadia: [
    { file: 'gandadia-1', alt: "Gành Đá Đĩa, Phú Yên", artist: "Sketyl none", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:G%C3%A0nh_%C4%90%C3%A1_%C4%90%C4%A9a_(16558228394).jpg" },
    { file: 'gandadia-2', alt: "Cột đá ở Gành Đá Đĩa", artist: "Sketyl none", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:G%C3%A0nh_%C4%90%C3%A1_%C4%90%C4%A9a_(16992911798).jpg" },
    { file: 'gandadia-3', alt: "Bán đảo Phương Mai, Quy Nhơn", artist: "Khachoangmmo", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:B%C3%A1n_%C4%91%E1%BA%A3o_Ph%C6%B0%C6%A1ng_Mai.jpg" },
  ],
  vinhhy: [
    { file: 'vinhhy-1', alt: "Cầu gỗ và thuyền ở vịnh Vĩnh Hy", artist: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:L%C3%A0ng_c%C3%A1_V%C4%A9nh_Hy.jpg" },
    { file: 'vinhhy-2', alt: "Bờ đá Núi Chúa, Ninh Thuận", artist: "Dotrihieu", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Coastal_view_from_Nui_Chua_National_Park.jpg" },
    { file: 'vinhhy-3', alt: "Vách đá vịnh Vĩnh Hy", artist: "Phương Huy", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:V%E1%BB%8Bnh_V%C4%A9nh_Hy_%E1%BB%9F_Ninh_Thu%E1%BA%ADn,_th%C3%A1ng_7_n%C4%83m_2012_(18).jpg" },
  ],
  dalat: [
    { file: 'dalat-1', alt: "Đà Lạt", artist: "Jane Jean", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:%C4%90%C3%A0_L%E1%BA%A1t_2008.jpg" },
    { file: 'dalat-2', alt: "Đường lên Langbiang, Đà Lạt", artist: "Tokeisan (thảo luận)", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:Leo_n%C3%BAi_%E1%BB%9F_Langbian,_%C4%90%C3%A0_L%E1%BA%A1t,_Vi%E1%BB%87t_Nam.jpeg" },
  ],
  yokdon: [
    { file: 'yokdon-1', alt: "Hồ Lắk, Đắk Lắk", artist: "Đỗ Tuấn Hưng", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Holak4.JPG" },
    { file: 'yokdon-2', alt: "Rừng khộp Yok Đôn", artist: "Đỗ Tuấn Hưng", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Yokdon8.JPG" },
  ],
  mangden: [
    { file: 'mangden-1', alt: "Làng Kon Pring, Măng Đen", artist: "Đào Phúc Quang Vũ", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Cuoc-song-nguoi-dong-bao-tai-lang-kon-pring-thi-tran-mang-den-kon-tum-31.jpg" },
    { file: 'mangden-2', alt: "Nhà ở làng Kon Pring, Măng Đen", artist: "Đào Phúc Quang Vũ", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Cuoc-song-nguoi-dong-bao-tai-lang-kon-pring-thi-tran-mang-den-kon-tum-27.jpg" },
  ],
  cairang: [
    { file: 'cairang-1', alt: "Ghe hàng trên sông Mê Kông", artist: "Radek Kucharski from Warsaw, Poland", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Life_on_Mekong_river_(51746520045).jpg" },
    { file: 'cairang-2', alt: "Ghe dưa hấu ở chợ nổi Cần Thơ", artist: "MoriCher", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Kan_Tao_Mekong_Delta_Vietnam.jpg" },
  ],
  camau: [
    { file: 'camau-1', alt: "Hoàng hôn ở Mũi Cà Mau", artist: "Ctvn wikiviet", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:Mui_Ca_Mau_005.JPG" },
    { file: 'camau-2', alt: "Cầu khỉ ra bãi bồi Cà Mau", artist: "Alphama", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:Mudflats_in_Dat_Mui.jpg" },
  ],
  phuquoc: [
    { file: 'phuquoc-1', alt: "Cáp treo Hòn Thơm, Phú Quốc", artist: "Vivu Vietnam", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Hon_Thom_Cable_Car_aerial_view_Phu_Quoc_Island_Vietnam.jpg" },
    { file: 'phuquoc-2', alt: "Cảng cá An Thới, Phú Quốc", artist: "Vivu Vietnam", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:An_Thoi_fishing_harbour_Sunset_Town_Sun_World_Phu_Quoc_Vietnam.jpg" },
    { file: 'phuquoc-3', alt: "Hoàng hôn ở Phú Quốc", artist: "Vivu Vietnam", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Kiss_Bridge_sunset_silhouette_crowd_Phu_Quoc_Island_Vietnam.jpg" },
  ],
  condao: [
    { file: 'condao-1', alt: "Đường ven biển Côn Đảo", artist: "Lam Tr Th", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:C%C3%B4n_%C4%90%E1%BA%A3o,_B%C3%A0_R%E1%BB%8Ba_-_V%C5%A9ng_T%C3%A0u,_Vietnam_-_panoramio_(4).jpg", focus: 0 },
    { file: 'condao-2', alt: "Di tích Chuồng Cọp, Côn Đảo", artist: "Tuderna", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", page: "https://commons.wikimedia.org/wiki/File:Chu%E1%BB%93ng_C%E1%BB%8Dp_Ph%C3%A1p_C%C3%B4n_%C4%90%E1%BA%A3o_-_panoramio.jpg" },
  ],
  baden: [
    { file: 'baden-1', alt: "Cáp treo núi Bà Đen, Tây Ninh", artist: "Baoothersks", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Aerial_tram_in_Black_Virgin_Mountain.jpg" },
    { file: 'baden-2', alt: "Núi Bà Đen", artist: "Nguyễn Thanh Quang 18:18, 16 December 2007 (UTC)", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:C%C3%A1p_treo_n%C3%BAi_B%C3%A0_%C4%90en.JPG" },
  ],
  hanoi: [
    { file: 'hanoi-1', alt: "Tháp Rùa lên đèn, hồ Hoàn Kiếm", artist: "cloud.shepherd", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Ho%C3%A0n_Ki%E1%BA%BFm_Lake.jpg" },
    { file: 'hanoi-2', alt: "Văn Miếu, Hà Nội", artist: "flowcomm", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Hanoi,_Vietnam_(49538286163).jpg" },
  ],
  mucangchai: [
    { file: 'mucangchai-1', alt: "Ruộng bậc thang Lìm Mông nhìn từ dù lượn", artist: "Mebayluon Paragliding", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Rice_terraces_of_Lim_Mong_valley_seen_from_a_paraglider,_Mu_Cang_Chai.jpg" },
    { file: 'mucangchai-2', alt: "Dù lượn trên lúa chín Lìm Mông", artist: "Mebayluon Paragliding", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Tandem_paragliding_over_golden_rice_terraces,_Lim_Mong,_Mu_Cang_Chai.jpg" },
  ],
  catba: [
    { file: 'catba-1', alt: "Vịnh Lan Hạ, Cát Bà", artist: "Christophe95", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Lan_Ha_Bay_20.jpg" },
    { file: 'catba-2', alt: "Tàu gỗ trên vịnh Lan Hạ", artist: "Christophe95", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Lan_Ha_Bay_19.jpg" },
    { file: 'catba-3', alt: "Nhà bè nuôi cá ở vịnh Lan Hạ", artist: "Christophe95", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Floating_houses_in_Lan_Ha_Bay_1.jpg" },
  ],
  coto: [
    { file: 'coto-1', alt: "Bãi Hồng Vàn, Cô Tô", artist: "Phuotcafe", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:B%C3%A3i_bi%E1%BB%83n_H%E1%BB%93ng_V%C3%A0n.jpg" },
    { file: 'coto-2', alt: "Thị trấn Cô Tô nhìn từ trên cao", artist: "Tuoipt", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:%E1%BA%A2NH_TO%C3%81N_C%E1%BA%A2NH_TH%E1%BB%8A_TR%E1%BA%A4N_C%C3%94_T%C3%94.jpg" },
  ],
  hoangsuphi: [
    { file: 'hoangsuphi-1', alt: "Lúa chín ở Hoàng Su Phì", artist: "NKSTTSSHNVN", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:NKS07164.jpg" },
    { file: 'hoangsuphi-2', alt: "Ruộng bậc thang Hoàng Su Phì", artist: "Quangpraha", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Ru%E1%BB%99ng_b%E1%BA%ADc_thang_%E1%BB%9F_Ho%C3%A0ng_Su_Ph%C3%AC.jpg" },
    { file: 'hoangsuphi-3', alt: "Cầu treo qua suối, Hoàng Su Phì", artist: "NKSTTSSHNVN", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:C%E1%BA%A7u_treo_B%E1%BA%A3n_Nh%C3%B9ng_-_NKS.jpg" },
  ],
  dienbien: [
    { file: 'dienbien-1', alt: "Nắng xuyên mây trên lòng chảo Mường Thanh", artist: "[Tycho] talk , http://shansov.net", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:M%C6%B0%E1%BB%9Dng_Thanh_Valley.jpg" },
    { file: 'dienbien-2', alt: "Nhà sàn Thái đen ở Mường Thanh", artist: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Traditional_Thai_Dam_House_-_Muong_Thanh_Valley_-_Dien_Bien_Phu_-_Vietnam_-_01_(48178539312).jpg" },
  ],
  hue: [
    { file: 'hue-1', alt: "Ngọ Môn, Huế", artist: "rhjpage", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Hue_Imperial_City_(40872823400).jpg" },
    { file: 'hue-2', alt: "Thuyền rồng trên sông Hương", artist: "Mig Gilbert from Brighton", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Dragon_boat_on_the_Perfume_River_(25606150197).jpg" },
    { file: 'hue-3', alt: "Hoàng hôn trên sông Hương", artist: "Karen Clarke Ng", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Hue_Sunset_(12051741936).jpg" },
  ],
  myson: [
    { file: 'myson-1', alt: "Tháp Chăm Mỹ Sơn", artist: "katiebordner", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:My_Son,_Champa_Temple_(25710254643).jpg" },
    { file: 'myson-2', alt: "Cửa tháp ở Mỹ Sơn", artist: "katiebordner", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:My_Son,_Champa_Temple_(26040153160).jpg" },
    { file: 'myson-3', alt: "Tường gạch chạm ở Mỹ Sơn", artist: "katiebordner", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:My_Son,_Champa_Temple_(26040154270).jpg" },
  ],
  culaocham: [
    { file: 'culaocham-1', alt: "Cù Lao Chàm nhìn từ biển", artist: "Kok Leng Yeo", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Cu_Lao_Cham_Marine_Park,_Vietnam.jpg" },
    { file: 'culaocham-2', alt: "Thuyền đậu ở Cù Lao Chàm", artist: "Robert Quan", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Cham_island_homestay.jpg" },
  ],
  muine: [
    { file: 'muine-1', alt: "Đồi cát Mũi Né", artist: "Vyacheslav Argenberg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:Vietnam,_Mui_Ne_sand_dune.jpg" },
    { file: 'muine-2', alt: "Phi lao trên đồi cát Mũi Né", artist: "Vyacheslav Argenberg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:Vietnam,_Mui_Ne_sand_dunes,_trees_on_the_sand.jpg" },
  ],
  pleiku: [
    { file: 'pleiku-1', alt: "Biển Hồ T’Nưng, Pleiku", artist: "Phó Nháy (talk)", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Ho_T%27Nung_(2).jpg" },
  ],
  cattien: [
    { file: 'cattien-1', alt: "Chèo xuồng ở Bàu Sấu, Nam Cát Tiên", artist: "1April1950", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Cat_Tien_Nat_Park_C_2021-11-06_by_1April1950.jpg" },
    { file: 'cattien-2', alt: "Hoàng hôn Nam Cát Tiên", artist: "1April1950", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Cat_Tien_Nat_Park_D_2021-11-06_by_1April1950.jpg" },
  ],
  nhavuon: [
    { file: 'nhavuon-1', alt: "Trái cây bày ở chợ", artist: "Dinkum", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Fruits_au_march%C3%A9.jpg" },
    { file: 'nhavuon-2', alt: "Xuồng chở trái cây", artist: "McKay Savage from London, UK", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Vietnam_08_-_134-_Cai_Be_floating_market_(3185921110).jpg" },
  ],
  tramchim: [
    { file: 'tramchim-1', alt: "Đồng sen Đồng Tháp", artist: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Sen_%E1%BB%9F_%C4%90%E1%BB%93ng_Th%C3%A1p.jpg" },
    { file: 'tramchim-2', alt: "Chim nước ở Tràm Chim", artist: "Quoilp at Vietnamese Wikipedia", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%93ng_c%E1%BB%8F_v%C3%A0_chim_n%C6%B0%E1%BB%9Bc.jpg" },
    { file: 'tramchim-3', alt: "Sếu ở vườn quốc gia Tràm Chim", artist: "Nhthien", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Chim_H%E1%BA%A1c_%E1%BB%9F_V%C6%B0%E1%BB%9Dn_Qu%E1%BB%91c_Gia_Tr%C3%A0m_Chim.jpg" },
  ],
  bentre: [
    { file: 'bentre-1', alt: "Chèo xuồng ở cồn Quy", artist: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Ch%C3%A8o_xu%E1%BB%93ng_%E1%BB%9F_c%E1%BB%93n_Quy.jpg" },
    { file: 'bentre-2', alt: "Lò dừa ven sông Bến Tre", artist: "Balon Greyjoy", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:20190924_coconut_pile-1.jpg" },
  ],
  cangio: [
    { file: 'cangio-1', alt: "Rừng ngập mặn Cần Giờ", artist: "Genghiskhan at Vietnamese Wikipedia", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:CangioForest.JPG" },
    { file: 'cangio-2', alt: "Dừa nước Rừng Sác", artist: "Lưu Ly (thảo luận)", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", page: "https://commons.wikimedia.org/wiki/File:R%E1%BB%ABng_S%C3%A1c_-_3.jpg" },
  ],
  'mon-pho': [
    { file: 'mon-pho-1', alt: "Phở ở Sài Gòn", artist: "androog", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Pho_in_Saigon.jpg" },
    { file: 'mon-pho-2', alt: "Bún bò Huế", artist: "Alpha from Melbourne, Australia", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:B%C3%BAn_b%C3%B2_hu%C3%AA_-_Dakao_Hoang.jpg" },
    { file: 'mon-pho-3', alt: "Bún bò Huế ở Đà Nẵng", artist: "Beelerb", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:B%C3%BAn_b%C3%B2_Hu%E1%BA%BF_%E1%BB%9F_%C4%90%C3%A0_N%E1%BA%B5ng.jpg" },
  ],
  'mon-cuon': [
    { file: 'mon-cuon-1', alt: "Gỏi cuốn chấm tương đậu", artist: "T.Tseng", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Spring_rolls_with_peanut_sauce.jpg" },
    { file: 'mon-cuon-2', alt: "Bánh xèo", artist: "pelican from Tokyo, Japan", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_x%C3%A8o_(15826153307).jpg" },
    { file: 'mon-cuon-3', alt: "Bún chả Hà Nội", artist: "Weetjesman", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Bun_cha_Hanoi.jpg" },
  ],
  'mon-bien': [
    { file: 'mon-bien-1', alt: "Cua Cà Mau", artist: "Phương Huy (thảo luận)", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:Cua_C%C3%A0_Mau_t%E1%BA%A1i_S%C3%A0i_G%C3%B2n_(th%C3%A1ng_7_n%C4%83m_2016)_(1).jpg" },
    { file: 'mon-bien-2', alt: "Ốc ở Nha Trang", artist: "Phương Huy (thảo luận)", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:Ngh%C3%AAu_l%E1%BB%A5a_Nha_Trang_(1).jpg" },
  ],
  'mon-cho': [
    { file: 'mon-cho-1', alt: "Hàng nướng ở Hội An", artist: "Isabell Schulz", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Street_food,_Hoi_An_(46343904032).jpg" },
    { file: 'mon-cho-2', alt: "Xiên que ở Cần Thơ", artist: "Gzzz", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Skewers_street_food_Can_Tho.jpg" },
  ],
  'mon-com': [
    { file: 'mon-com-1', alt: "Cơm tấm ở Đà Nẵng", artist: "Christopher Crouzet", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:C%C6%A1m_T%E1%BA%A5m,_Da_Nang,_Vietnam.jpg" },
  ],
  'mon-ca-phe': [
    { file: 'mon-ca-phe-1', alt: "Cà phê trứng", artist: "David McKelvey from Brisbane, Australia", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Egg_Coffee_(6923068614).jpg" },
  ],
  'mon-trai-cay': [
    { file: 'mon-trai-cay-1', alt: "Trái cây bán trên vịnh Hạ Long", artist: "McKay Savage from London, UK", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Vietnam_08_-_46_-_fruit_for_sale_on_Halong_Bay_(3171231510).jpg" },
    { file: 'mon-trai-cay-2', alt: "Chôm chôm ở chợ", artist: "McKay Savage from London, UK", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Vietnam_08_-_164_-_rambutam_and_fruit_at_the_market_(3186660549).jpg" },
  ],
  puluong: [
    { file: 'puluong-1', alt: "Nhà sàn người Mường trong sương", artist: "vi:user:Viethavvh", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Muong_stilt_houses.jpg" },
  ],
};
