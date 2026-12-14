import { ACTIONS, cleanPermissions } from "../utils/accounts";

const choice = "flex min-h-11 items-center gap-2 text-sm font-normal text-ink";
const box = "size-4 shrink-0 accent-brand";

// Pilihan izin admin atas akun petugas
function PermissionInput({ value, officers, onChange }) {
  const current = cleanPermissions(value);
  const { actions } = current;
  const all = current.officers === "all";
  const impliedRead = actions.includes("update") || actions.includes("delete");

  const toggle = (list, item, checked) =>
    checked ? [...list, item] : list.filter((entry) => entry !== item);

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-sm font-medium text-muted">Izin atas akun petugas</legend>
        <div className="grid grid-cols-2 gap-x-6 sm:flex">
          {ACTIONS.map(([key, label]) => (
            <label key={key} className={choice}>
              <input
                type="checkbox"
                className={box}
                checked={actions.includes(key)}
                disabled={key === "read" && impliedRead}
                onChange={(event) =>
                  onChange({ ...current, actions: toggle(actions, key, event.target.checked) })
                }
              />
              {label}
            </label>
          ))}
        </div>
        {impliedRead && (
          <p className="text-xs font-normal text-muted">Ubah dan Hapus sudah termasuk Lihat.</p>
        )}
      </fieldset>

      {actions.includes("read") && (
        <fieldset>
          <legend className="text-sm font-medium text-muted">Berlaku untuk</legend>
          <label className={choice}>
            <input
              type="checkbox"
              className={box}
              checked={all}
              onChange={(event) =>
                onChange({ ...current, officers: event.target.checked ? "all" : [] })
              }
            />
            Semua petugas, termasuk akun baru
          </label>
          {!all && (
            <div className="grid gap-x-6 border-t border-line/30 pt-1 sm:grid-cols-2 lg:grid-cols-3">
              {officers.map((officer) => (
                <label key={officer.id} className={`${choice} min-w-0`}>
                  <input
                    type="checkbox"
                    className={box}
                    checked={current.officers.includes(officer.id)}
                    onChange={(event) =>
                      onChange({
                        ...current,
                        officers: toggle(current.officers, officer.id, event.target.checked),
                      })
                    }
                  />
                  <span className="min-w-0 break-words">{officer.name}</span>
                </label>
              ))}
              {!officers.length && (
                <p className="py-2 text-sm font-normal text-muted">Belum ada akun petugas.</p>
              )}
            </div>
          )}
        </fieldset>
      )}
    </div>
  );
}

export default PermissionInput;
