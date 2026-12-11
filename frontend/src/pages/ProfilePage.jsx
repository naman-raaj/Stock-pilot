import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Briefcase, Calendar, Camera, Mail, MapPin, ShieldCheck } from 'lucide-react';
import Avatar from '../components/common/Avatar';
import FormField from '../components/common/FormField';
import { Spinner } from '../components/common/Feedback';
import useApiData from '../hooks/useApiData';
import useToast from '../hooks/useToast';
import { profileApi } from '../api/services';
import { userUpdated } from '../store/authSlice';
import { hasErrors, validateProfileForm } from '../utils/validators';
import { formatDate, getErrorMessage, getFieldErrors, timeAgo } from '../utils/formatters';

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export default function ProfilePage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const user = useSelector((state) => state.auth.user);
  const fileInputRef = useRef(null);

  const [values, setValues] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    phone: user.phone || '',
    location: user.location || '',
    website: user.website || '',
    bio: user.bio || '',
  });
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const { data: activityData, loading: activityLoading, reload: reloadActivity } = useApiData(() => profileApi.activity(), []);
  const activities = activityData?.data || [];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: validateProfileForm({ ...values, [name]: value })[name] }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setErrors((previous) => ({ ...previous, [name]: validateProfileForm(values)[name] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formErrors = validateProfileForm(values);
    setErrors(formErrors);
    if (hasErrors(formErrors)) return;

    setIsSaving(true);
    try {
      const response = await profileApi.update(values);
      dispatch(userUpdated(response.data));
      toast.success('Profile updated');
      reloadActivity();
    } catch (error) {
      setErrors((previous) => ({ ...previous, ...getFieldErrors(error) }));
      toast.error(getErrorMessage(error, 'Could not save profile'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // so the change event fires even when the same file is chosen again
    if (!file) return;

    if (!allowedImageTypes.includes(file.type)) {
      toast.error('Please choose a JPG, PNG or WEBP image');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      toast.error('Image must be smaller than 2MB');
      return;
    }

    setIsUploading(true);
    try {
      const response = await profileApi.uploadAvatar(file);
      dispatch(userUpdated(response.data));
      toast.success('Profile photo updated');
      reloadActivity();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not upload photo'));
    } finally {
      setIsUploading(false);
    }
  };

  const textField = (name, label, props = {}) => (
    <FormField label={label} name={name} error={errors[name]} required={props.required} hint={props.hint}>
      <input id={name} name={name} className="form-input" value={values[name]} onChange={handleChange} onBlur={handleBlur} {...props} />
    </FormField>
  );

  return (
    <div className="profile-page">
      <section className="profile-banner">
        <div className="profile-banner-cover" />
        <div className="profile-banner-content">
          <div className="profile-avatar-wrapper">
            <Avatar src={user.avatar} name={user.fullName} size={104} className="profile-avatar" />
            <button type="button" className="profile-avatar-button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} aria-label="Change photo">
              {isUploading ? <Spinner size={16} /> : <Camera size={17} />}
            </button>
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleAvatarSelected} />
          </div>

          <div className="profile-identity">
            <h2>{user.fullName}</h2>
            <p>@{user.username}</p>
            <ul className="profile-meta">
              <li><Mail size={15} /> {user.email}</li>
              {user.company && <li><Briefcase size={15} /> {user.company}</li>}
              {user.location && <li><MapPin size={15} /> {user.location}</li>}
              <li><ShieldCheck size={15} /> <span className="category-chip">{user.role}</span></li>
            </ul>
          </div>
        </div>
      </section>

      <div className="profile-layout">
        <form className="panel-card profile-form" onSubmit={handleSubmit} noValidate>
          <header className="panel-header">
            <div>
              <h3>Personal information</h3>
              <p>These details are saved to your account</p>
            </div>
          </header>

          <div className="form-row">
            {textField('firstName', 'First name', { required: true })}
            {textField('lastName', 'Last name', { required: true })}
          </div>
          <div className="form-row">
            {textField('phone', 'Phone', { placeholder: '+91 98765 43210' })}
            {textField('location', 'Location', { placeholder: 'City, Country' })}
          </div>
          {textField('website', 'Website', { placeholder: 'https://your-portfolio.com' })}

          <FormField label="Bio" name="bio" error={errors.bio} hint={`${values.bio.length}/200`}>
            <textarea id="bio" name="bio" rows={3} className="form-input form-textarea" value={values.bio} onChange={handleChange} onBlur={handleBlur} placeholder="Tell us a little about yourself…" />
          </FormField>

          <div className="form-actions">
            <button type="submit" className="button button-primary" disabled={isSaving}>
              {isSaving && <Spinner size={14} />} Save changes
            </button>
          </div>
        </form>

        <aside className="profile-side">
          <article className="panel-card">
            <header className="panel-header">
              <div>
                <h3>Account</h3>
              </div>
            </header>
            <dl className="account-list">
              <div><dt><Calendar size={15} /> Member since</dt><dd>{formatDate(user.createdAt)}</dd></div>
              <div><dt><Calendar size={15} /> Last login</dt><dd>{user.lastLoginAt ? timeAgo(user.lastLoginAt) : '-'}</dd></div>
            </dl>
          </article>

          <article className="panel-card">
            <header className="panel-header">
              <div>
                <h3>Activity log</h3>
                <p>Your recent actions</p>
              </div>
            </header>
            {activityLoading && !activityData ? (
              <p className="panel-empty">Loading…</p>
            ) : activities.length === 0 ? (
              <p className="panel-empty">No activity yet</p>
            ) : (
              <ul className="activity-list">
                {activities.slice(0, 8).map((item) => (
                  <li key={item._id} className="activity-item">
                    <span className="activity-dot" />
                    <div>
                      <p>{item.message}</p>
                      <small>{timeAgo(item.createdAt)}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </aside>
      </div>
    </div>
  );
}
