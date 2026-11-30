import { t, type TranslationKey } from '@/i18n';
import { medalsFor, totalStars } from '@/state/progress';
import type { Profile } from '@/state/schema';
import { useApp } from '@/state/store';
import { Dialog } from './Dialog';
import { Icon } from './Icon';
import { Plusi } from './Plusi';
import { PLUSI_COLORS, plusiCss, type PlusiColorId } from './plusiColor';
import { PLUSI_WEAR, type PlusiWearId } from './plusiWear';

function lockedLabel(name: string, medals: number): string {
  return `${name}, ${
    medals === 1 ? t('plusiColor.lockedOne') : t('plusiColor.locked', { params: { n: medals } })
  }`;
}

function Lock({ medals }: { medals: number }) {
  return (
    <span className="plusi-swatch__lock" aria-hidden="true">
      <Icon name="lock" />
      {medals}
    </span>
  );
}

/**
 * "הפלוסי שלי": the child picks the colour of her Plusi and what he wears. Three
 * of each are open from the start; the others open one by one with the star
 * medals (the closed ones say when). A choice shows at once on the Plusis of the
 * other row; the dialog stays open until she says she is done.
 */
export function PlusiPicker({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const progress = useApp((s) => s.data.progress[profile.id]);
  const setPlusiColor = useApp((s) => s.setPlusiColor);
  const setPlusiWear = useApp((s) => s.setPlusiWear);
  const medals = medalsFor(totalStars(progress));
  const color: PlusiColorId = profile.plusiColor ?? 'usual';
  const wear: PlusiWearId = profile.plusiWear ?? 'none';
  return (
    <Dialog
      title={t('plusiColor.title')}
      onClose={onClose}
      actions={
        <button type="button" className="btn btn--primary" onClick={onClose}>
          {t('plusiWear.done')}
        </button>
      }
    >
      <p className="plusi-picker__intro">{t('plusiColor.intro')}</p>
      <ul className="plusi-picker plusi-picker--colors" role="list">
        {PLUSI_COLORS.map((c) => {
          const open = medals >= c.medals;
          const name = t(`plusiColor.${c.id}` as TranslationKey);
          return (
            <li key={c.id}>
              <button
                type="button"
                className={c.id === color ? 'plusi-swatch plusi-swatch--on' : 'plusi-swatch'}
                aria-pressed={c.id === color}
                aria-label={open ? name : lockedLabel(name, c.medals)}
                disabled={!open}
                onClick={() => setPlusiColor(profile.id, c.id)}
              >
                <span
                  className="plusi-swatch__plusi"
                  style={{ ['--plusi-color' as string]: plusiCss(c.id) }}
                >
                  <Plusi size="100%" decorative wear="none" />
                </span>
                {open ? null : <Lock medals={c.medals} />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="plusi-picker__intro plusi-picker__intro--more">{t('plusiWear.intro')}</p>
      <ul className="plusi-picker" role="list">
        {PLUSI_WEAR.map((w) => {
          const open = medals >= w.medals;
          const name = t(`plusiWear.${w.id}` as TranslationKey);
          return (
            <li key={w.id}>
              <button
                type="button"
                className={w.id === wear ? 'plusi-swatch plusi-swatch--on' : 'plusi-swatch'}
                aria-pressed={w.id === wear}
                aria-label={open ? name : lockedLabel(name, w.medals)}
                disabled={!open}
                onClick={() => setPlusiWear(profile.id, w.id)}
              >
                <span
                  className="plusi-swatch__plusi"
                  style={{ ['--plusi-color' as string]: plusiCss(color) }}
                >
                  <Plusi size="100%" decorative wear={w.id} />
                </span>
                {open ? null : <Lock medals={w.medals} />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="muted plusi-picker__note">{t('plusiColor.note')}</p>
    </Dialog>
  );
}
