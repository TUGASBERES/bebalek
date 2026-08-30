# Google CMS foundation

Google Sheets dan Google Drive dipakai sebagai CMS editorial, bukan sebagai database transaksi.

Target sheet: REGIONS, AREAS, STAYS, ROOM_TYPES, AMENITIES, DESTINATIONS, DESTINATION_CATEGORIES, TRIP_ROUTES, RIDE_ROUTES, TRENDING, CONTENT, FAQ, FOOTER, SEO.

Data user, password, booking, payment, room inventory, favorites, dan trip tersimpan di PostgreSQL.

Implementasi OAuth/service account dan job sinkronisasi masuk Sprint Google CMS setelah credential proyek tersedia.
