import { useCallback, useState } from 'react';
import { ConfirmationModal } from './components/ConfirmationModal';
import { CSVImporter } from './components/CSVImporter';
import { Dashboard } from './components/Dashboard';
import { DocumentationView } from './components/DocumentationView';
import { Navbar } from './components/Navbar';
import { ProjectsView } from './components/ProjectsView';
import { SaveProjectModal } from './components/SaveProjectModal';
import { StudioWorkspace } from './components/StudioWorkspace';
import { ToastNotification } from './components/ToastNotification';
import { SampleDatasetDefinition } from './data/sampleDatasets';
import { useChartState } from './hooks/useChartState';
import { useLocalStorageProjects, useTheme } from './hooks/useLocalStorage';
import { Dataset } from './types/dataset';
import {
  AppView,
  ConfirmationState,
  SavedProject,
  ToastMessage,
  ToastType,
} from './types/project';
import { ExportFormat } from './utils/chartExport';

const CLOSED_CONFIRMATION: ConfirmationState = {
  isOpen: false,
  title: '',
  message: '',
  confirmLabel: 'Confirm',
  onConfirm: () => {},
};

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [saveModalState, setSaveModalState] = useState<{
    isOpen: boolean;
    mode: 'save' | 'rename';
    targetProject?: SavedProject;
  }>({ isOpen: false, mode: 'save' });
  const [confirmation, setConfirmation] =
    useState<ConfirmationState>(CLOSED_CONFIRMATION);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const { theme, toggleTheme } = useTheme();
  const chartState = useChartState();
  const projectStorage = useLocalStorageProjects();

  const pushToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = `toast_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // --- Save / Rename Project Handlers ---

  const handleOpenSaveModal = useCallback(() => {
    if (chartState.validation.isEmptyDataset) {
      setCurrentView('studio');
      pushToast(
        'info',
        'Add data before saving',
        'Enter values in the Data Editor or import a CSV file to save a project.'
      );
      return;
    }
    setSaveModalState({ isOpen: true, mode: 'save' });
  }, [chartState.validation.isEmptyDataset, pushToast]);

  const handleOpenRenameModal = useCallback((project: SavedProject) => {
    setSaveModalState({
      isOpen: true,
      mode: 'rename',
      targetProject: project,
    });
  }, []);

  const handleSaveModalSubmit = useCallback(
    (name: string, saveAsNew: boolean) => {
      if (saveModalState.mode === 'rename' && saveModalState.targetProject) {
        const res = projectStorage.renameProject(
          saveModalState.targetProject.id,
          name
        );
        if (res.ok) {
          if (chartState.activeProjectId === saveModalState.targetProject.id) {
            chartState.setProjectName(name);
          }
          pushToast('success', 'Project renamed', `Renamed to "${name}".`);
        } else {
          pushToast('error', 'Storage error', res.error);
        }
        return;
      }

      const res = projectStorage.saveProject({
        id: saveAsNew ? null : chartState.activeProjectId,
        name,
        dataset: chartState.dataset,
        chartType: chartState.chartType,
        chartConfig: chartState.chartConfig,
      });

      if (res.ok && res.project) {
        chartState.markSavedAs(res.project.id, res.project.name);
        pushToast(
          'success',
          res.isUpdate ? 'Project updated' : 'Project saved',
          `"${res.project.name}" is saved in browser LocalStorage.`
        );
      } else {
        pushToast(
          'error',
          'Could not save project',
          res.error ?? 'LocalStorage operation failed.'
        );
      }
    },
    [chartState, projectStorage, pushToast, saveModalState]
  );

  // --- Project Lifecycle Handlers ---

  const handleCreateNewChart = useCallback(() => {
    chartState.createNewWorkspace();
    setCurrentView('studio');
  }, [chartState]);

  const handleResumeDraft = useCallback(() => {
    chartState.resumeDraft();
    setCurrentView('studio');
    pushToast('info', 'Draft restored', 'Resumed your last unsaved local session.');
  }, [chartState, pushToast]);

  const handleDismissDraft = useCallback(() => {
    chartState.dismissDraft();
    pushToast('info', 'Unsaved draft discarded');
  }, [chartState, pushToast]);

  const handleOpenProject = useCallback(
    (project: SavedProject) => {
      chartState.loadSavedProject(project);
      setCurrentView('studio');
      pushToast('info', 'Project loaded', `Opened "${project.name}".`);
    },
    [chartState, pushToast]
  );

  const handleRequestDeleteProject = useCallback(
    (project: SavedProject) => {
      setConfirmation({
        isOpen: true,
        title: 'Delete saved project?',
        message: `Are you sure you want to permanently remove "${project.name}" from browser LocalStorage? This cannot be undone.`,
        confirmLabel: 'Delete Project',
        variant: 'danger',
        onConfirm: () => {
          const res = projectStorage.deleteProject(project.id);
          if (res.ok) {
            pushToast('success', 'Project deleted', `"${project.name}" was removed.`);
          } else {
            pushToast('error', 'Storage error', res.error);
          }
        },
      });
    },
    [projectStorage, pushToast]
  );

  const handleRequestClearAllProjects = useCallback(() => {
    setConfirmation({
      isOpen: true,
      title: 'Clear all saved projects?',
      message:
        'This will permanently remove all CHARTCRAFT projects stored in this browser. Make sure you have exported any charts you want to keep.',
      confirmLabel: 'Clear All Projects',
      variant: 'danger',
      onConfirm: () => {
        const res = projectStorage.clearProjects();
        if (res.ok) {
          pushToast('success', 'Saved projects cleared');
        } else {
          pushToast('error', 'Storage error', res.error);
        }
      },
    });
  }, [projectStorage, pushToast]);

  // --- Dataset & CSV Handlers ---

  const handleLoadSample = useCallback(
    (sample: SampleDatasetDefinition) => {
      chartState.loadSampleDataset(sample);
      setCurrentView('studio');
      pushToast(
        'info',
        'Sample dataset loaded',
        `Loaded "${sample.name}" in the Studio.`
      );
    },
    [chartState, pushToast]
  );

  const handleCSVImportSuccess = useCallback(
    (importedDataset: Dataset, fileName: string, warnings: string[]) => {
      chartState.loadImportedDataset(importedDataset, fileName);
      setCurrentView('studio');
      if (warnings.length > 0) {
        pushToast(
          'warning',
          'CSV imported with notes',
          warnings[0]
        );
      } else {
        pushToast(
          'success',
          'CSV imported successfully',
          `Loaded ${importedDataset.rows.length} rows and ${importedDataset.columns.length} columns from "${fileName}".`
        );
      }
    },
    [chartState, pushToast]
  );

  const handleCSVImportError = useCallback(
    (error: string) => {
      pushToast('error', 'CSV import failed', error);
    },
    [pushToast]
  );

  const handleRequestClearDataset = useCallback(() => {
    setConfirmation({
      isOpen: true,
      title: 'Clear dataset rows?',
      message:
        'All rows currently in the Data Editor will be removed. You can add new rows manually or import a CSV file afterward.',
      confirmLabel: 'Clear Dataset',
      variant: 'danger',
      onConfirm: () => {
        chartState.clearDataset();
        pushToast('info', 'Dataset cleared');
      },
    });
  }, [chartState, pushToast]);

  const handleRequestResetSettings = useCallback(() => {
    setConfirmation({
      isOpen: true,
      title: 'Reset chart customisation?',
      message:
        'Title styling, colours, axis settings, and legend overrides will return to defaults. Your dataset rows will remain untouched.',
      confirmLabel: 'Reset Settings',
      variant: 'primary',
      onConfirm: () => {
        chartState.resetChartSettings();
        pushToast('info', 'Chart settings reset to defaults');
      },
    });
  }, [chartState, pushToast]);

  // --- Export Notifications ---

  const handleExportSuccess = useCallback(
    (format: ExportFormat) => {
      pushToast(
        'success',
        'Chart downloaded',
        `Saved high-resolution ${format.toUpperCase()} image to your device.`
      );
    },
    [pushToast]
  );

  const handleExportError = useCallback(
    (message: string) => {
      pushToast('error', 'Export failed', message);
    },
    [pushToast]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSaveModal={handleOpenSaveModal}
        hasUnsavedChanges={chartState.hasUnsavedChanges}
        savedProjectsCount={projectStorage.projects.length}
      />

      <div className="flex-1">
        {currentView === 'dashboard' && (
          <Dashboard
            projects={projectStorage.projects}
            activeProjectId={chartState.activeProjectId}
            recoverableDraft={chartState.recoverableDraft}
            onCreateNew={handleCreateNewChart}
            onResumeDraft={handleResumeDraft}
            onDismissDraft={handleDismissDraft}
            onOpenCSVImport={() => setCsvModalOpen(true)}
            onOpenProjectsView={() => setCurrentView('projects')}
            onOpenProject={handleOpenProject}
            onRenameProject={handleOpenRenameModal}
            onDeleteProject={handleRequestDeleteProject}
            onLoadSample={handleLoadSample}
          />
        )}

        {currentView === 'studio' && (
          <StudioWorkspace
            projectName={chartState.projectName}
            onChangeProjectName={chartState.setProjectName}
            dataset={chartState.dataset}
            chartType={chartState.chartType}
            chartConfig={chartState.chartConfig}
            validation={chartState.validation}
            processedChart={chartState.processedChart}
            onSelectChartType={chartState.setChartType}
            onUpdateConfig={chartState.updateConfig}
            onUpdateCell={chartState.updateCell}
            onAddRow={chartState.addRow}
            onDeleteRow={chartState.deleteRow}
            onAddColumn={chartState.addColumn}
            onRenameColumn={chartState.renameColumn}
            onSetColumnType={chartState.setColumnType}
            onDeleteColumn={chartState.deleteColumn}
            onRequestClearDataset={handleRequestClearDataset}
            onResetSampleDataset={() => {
              chartState.resetToStarterDataset();
              pushToast('info', 'Starter sample data restored');
            }}
            onLoadSampleDataset={handleLoadSample}
            onOpenCSVImport={() => setCsvModalOpen(true)}
            onRequestResetSettings={handleRequestResetSettings}
            onExportSuccess={handleExportSuccess}
            onExportError={handleExportError}
          />
        )}

        {currentView === 'projects' && (
          <ProjectsView
            projects={projectStorage.projects}
            activeProjectId={chartState.activeProjectId}
            storageAvailable={projectStorage.storageAvailable}
            storageWarning={projectStorage.storageWarning}
            storageBytes={projectStorage.storageBytes}
            onCreateNew={handleCreateNewChart}
            onOpenProject={handleOpenProject}
            onRenameProject={handleOpenRenameModal}
            onDeleteProject={handleRequestDeleteProject}
            onRequestClearAll={handleRequestClearAllProjects}
          />
        )}

        {currentView === 'docs' && (
          <DocumentationView onOpenStudio={() => setCurrentView('studio')} />
        )}
      </div>

      {/* Global Modals & Toast Stack */}
      <CSVImporter
        isOpen={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        onImportSuccess={handleCSVImportSuccess}
        onImportError={handleCSVImportError}
      />

      <SaveProjectModal
        isOpen={saveModalState.isOpen}
        mode={saveModalState.mode}
        initialName={
          saveModalState.mode === 'rename' && saveModalState.targetProject
            ? saveModalState.targetProject.name
            : chartState.projectName
        }
        isExistingProject={Boolean(chartState.activeProjectId)}
        onClose={() => setSaveModalState({ isOpen: false, mode: 'save' })}
        onSubmit={handleSaveModalSubmit}
      />

      <ConfirmationModal
        state={confirmation}
        onClose={() => setConfirmation(CLOSED_CONFIRMATION)}
      />

      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
