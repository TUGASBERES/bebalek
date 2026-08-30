import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

const areas = ["Mandalika", "Kuta", "Selong Belanak", "Sembalun", "Tetebatu", "Senggigi", "Sekotong", "Senaru", "Gili", "Mataram"];

export function BookingSearch({ locale }: { locale: Locale }) {
  const t = getMessages(locale).home.search;
  return (
    <form className="booking-search" action={`/${locale}/stay`} method="get">
      <label className="search-field search-location">
        <span>{t.location}</span>
        <input name="location" list="bebalek-areas" placeholder={t.placeholder} autoComplete="off" />
        <datalist id="bebalek-areas">{areas.map((area) => <option value={area} key={area} />)}</datalist>
      </label>
      <label className="search-field">
        <span>{t.checkIn}</span>
        <input name="checkin" type="date" />
      </label>
      <label className="search-field">
        <span>{t.checkOut}</span>
        <input name="checkout" type="date" />
      </label>
      <label className="search-field search-guests">
        <span>{t.guests}</span>
        <select name="guests" defaultValue="2">
          {[1,2,3,4,5,6,7,8].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <button className="search-submit" type="submit">{t.submit} →</button>
    </form>
  );
}
