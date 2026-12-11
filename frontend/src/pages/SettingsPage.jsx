import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Activity, Bell, Database, Download, Globe, LayoutPanelLeft, RefreshCw, Server } from 'lucide-react';
import { Spinner } from '../components/common/Feedback';
import useApiData from '../hooks/useApiData';
import useToast from '../hooks/useToast';
import { productApi, profileApi, systemApi } from '../api/services';
import { userUpdated } from '../store/authSlice';
import { defaultPreferences } from '../store/uiSlice';
import { getErrorMessage } from '../utils/formatters';

function SwitchControl({ checked, onChange, label }) {
  return (
    <label className="switch-control">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-label={label} />
      <span className="switch-track">
        <span className="switch-thumb" />
      </span>
    </label>
  );
}

function SettingRow({ title, description, children }) {
  return (
    <div className="setting-row">
      <div className="setting-row-text">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      <div className="setting-row-control">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const savedPreferences = useSelector((state) => state.ui.preferences);

  const [draft, setDraft] = useState(savedPreferences);

  // Keep the draft in sync after a save or when new preferences arrive from the server
  useEffect(() => setDraft(savedPreferences), [savedPreferences]);
  const [isSaving, setIsSaving] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data: health, loading: healthLoading, error: healthError, reload: reloadHealth } = useApiData(() => systemApi.health(), []);

  const updateDraft = (field, value) => setDraft((previous) => ({ ...previous, [field]: value }));
  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedPreferences);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await profileApi.updatePreferences({
        ...draft,
        pageSize: Number(draft.pageSize),
        lowStockThreshold: Number(draft.lowStockThreshold),
      });
      dispatch(userUpdated(response.data));
      toast.success('Settings saved');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save settings'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleImport = async () => {
    setIsImporting(true);
    try {
      const response = await productApi.importFromDummyJson();
      const { fetched, inserted } = response.data;
      toast.success(inserted ? `${inserted} new products imported` : `All ${fetched} products already exist`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Import failed'));
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await productApi.exportCsv({});
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'products.csv';
      link.click();
      URL.revokeObjectURL(downloadUrl);
      toast.success('CSV download started');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Export failed'));
    } finally {
      setIsExporting(false);
    }
  };

  const apiIsUp = health?.status === 'ok';
  const databaseIsUp = health?.database === 'connected';

  return (
    <div className="settings-page">
      <section className="page-heading">
        <div>
          <h2>Settings</h2>
          <p>Control how your dashboard behaves. These settings are saved with your account in MongoDB.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="button button-ghost" onClick={() => setDraft(defaultPreferences)} disabled={isSaving}>
            Reset to default
          </button>
          <button type="button" className="button button-primary" onClick={handleSave} disabled={!isDirty || isSaving}>
            {isSaving && <Spinner size={14} />} Save settings
          </button>
        </div>
      </section>

      <div className="settings-grid">
        <section className="panel-card settings-card">
          <header className="settings-card-header">
            <span className="settings-card-icon"><LayoutPanelLeft size={20} /></span>
            <div>
              <h3>Display & layout</h3>
              <p>Table and navigation behaviour</p>
            </div>
          </header>

          <SettingRow title="Table density" description="Increase or decrease the spacing between rows.">
            <select className="form-input" value={draft.density} onChange={(event) => updateDraft('density', event.target.value)}>
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </SettingRow>

          <SettingRow title="Rows per page" description="How many rows to show per page in the products table.">
            <select className="form-input" value={draft.pageSize} onChange={(event) => updateDraft('pageSize', Number(event.target.value))}>
              <option value={10}>10 rows</option>
              <option value={20}>20 rows</option>
              <option value={50}>50 rows</option>
            </select>
          </SettingRow>

          <SettingRow title="Collapse sidebar" description="Keep the sidebar collapsed (icons only) after signing in.">
            <SwitchControl checked={draft.sidebarCollapsed} onChange={(value) => updateDraft('sidebarCollapsed', value)} label="Collapse sidebar" />
          </SettingRow>

          <SettingRow title="Reduce motion" description="Turn off animations and transitions.">
            <SwitchControl checked={draft.reduceMotion} onChange={(value) => updateDraft('reduceMotion', value)} label="Reduce motion" />
          </SettingRow>
        </section>

        <section className="panel-card settings-card">
          <header className="settings-card-header">
            <span className="settings-card-icon settings-card-icon-warning"><Bell size={20} /></span>
            <div>
              <h3>Notifications</h3>
              <p>Control low stock alerts</p>
            </div>
          </header>

          <SettingRow title="Low stock alerts" description="Show low stock products in the topbar bell icon.">
            <SwitchControl checked={draft.lowStockAlerts} onChange={(value) => updateDraft('lowStockAlerts', value)} label="Low stock alerts" />
          </SettingRow>

          <SettingRow title="Alert threshold" description="An alert appears when stock is at or below this number.">
            <div className="number-stepper">
              <input
                type="number"
                min="1"
                max="100"
                className="form-input"
                value={draft.lowStockThreshold}
                disabled={!draft.lowStockAlerts}
                onChange={(event) => updateDraft('lowStockThreshold', event.target.value === '' ? '' : Number(event.target.value))}
              />
              <span>units</span>
            </div>
          </SettingRow>
        </section>

        <section className="panel-card settings-card">
          <header className="settings-card-header">
            <span className="settings-card-icon settings-card-icon-success"><Database size={20} /></span>
            <div>
              <h3>Data management</h3>
              <p>Import and export product data</p>
            </div>
          </header>

          <SettingRow title="Import from DummyJSON" description="Fetch all products from the free API into MongoDB. Products you have edited will not be overwritten.">
            <button type="button" className="button button-secondary" onClick={handleImport} disabled={isImporting}>
              {isImporting ? <Spinner size={14} /> : <RefreshCw size={16} />} Import now
            </button>
          </SettingRow>

          <SettingRow title="Export products" description="Download the entire catalogue as a CSV file.">
            <button type="button" className="button button-secondary" onClick={handleExport} disabled={isExporting}>
              {isExporting ? <Spinner size={14} /> : <Download size={16} />} Download CSV
            </button>
          </SettingRow>
        </section>

        <section className="panel-card settings-card">
          <header className="settings-card-header">
            <span className="settings-card-icon settings-card-icon-info"><Activity size={20} /></span>
            <div>
              <h3>System status</h3>
              <p>Live health of the backend and database</p>
            </div>
          </header>

          <ul className="status-list">
            <li>
              <span><Server size={16} /> Express API</span>
              <span className={`status-pill ${apiIsUp ? 'status-pill-success' : 'status-pill-danger'}`}>
                {healthLoading ? 'Checking…' : apiIsUp ? 'Online' : 'Offline'}
              </span>
            </li>
            <li>
              <span><Database size={16} /> MongoDB</span>
              <span className={`status-pill ${databaseIsUp ? 'status-pill-success' : 'status-pill-danger'}`}>
                {healthLoading ? 'Checking…' : databaseIsUp ? 'Connected' : 'Disconnected'}
              </span>
            </li>
            <li>
              <span><Globe size={16} /> DummyJSON live API</span>
              <span className={`status-pill ${health?.dummyJson === 'online' ? 'status-pill-success' : 'status-pill-warning'}`}>
                {healthLoading ? 'Checking…' : health?.dummyJson === 'online' ? 'Online' : 'Offline (demo data)'}
              </span>
            </li>
            <li>
              <span><Activity size={16} /> Server uptime</span>
              <strong>{health ? `${Math.floor(health.uptimeSeconds / 60)} min` : '-'}</strong>
            </li>
          </ul>
          {healthError && <p className="form-error">{healthError}</p>}

          <button type="button" className="button button-secondary button-block" onClick={reloadHealth} disabled={healthLoading}>
            <RefreshCw size={16} className={healthLoading ? 'icon-spinning' : ''} /> Re-check status
          </button>
        </section>
      </div>
    </div>
  );
}
