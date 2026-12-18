import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [info, setInfo] = useState({ name: user.name, email: user.email });
  const [infoMsg, setInfoMsg] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState(null);

  const saveInfo = async (e) => {
    e.preventDefault();
    try {
      const { user: updated } = await api.updateProfile(info);
      setUser(updated);
      setInfoMsg({ ok: true, text: 'Profile updated.' });
    } catch (err) {
      setInfoMsg({ ok: false, text: err.message });
    }
  };

  const savePw = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 8) return setPwMsg({ ok: false, text: 'New password must be at least 8 characters.' });
    if (pw.newPassword !== pw.confirm) return setPwMsg({ ok: false, text: 'New passwords do not match.' });
    try {
      await api.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwMsg({ ok: true, text: 'Password changed.' });
    } catch (err) {
      setPwMsg({ ok: false, text: err.message });
    }
  };

  const Msg = ({ m }) => m && <div className={`alert ${m.ok ? 'ok' : 'error'}`} role="status">{m.text}</div>;

  return (
    <>
      <div className="page-head"><h1>Profile</h1></div>
      <div className="two-col">
        <form className="panel" onSubmit={saveInfo}>
          <h2>Your details</h2>
          <Msg m={infoMsg} />
          <label>Name
            <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} required />
          </label>
          <label>Email
            <input type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} required />
          </label>
          <button className="btn primary">Save changes</button>
        </form>

        <form className="panel" onSubmit={savePw}>
          <h2>Change password</h2>
          <Msg m={pwMsg} />
          <label>Current password
            <input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
          </label>
          <label>New password
            <input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
          </label>
          <label>Confirm new password
            <input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
          </label>
          <button className="btn primary">Change password</button>
        </form>
      </div>
    </>
  );
}
