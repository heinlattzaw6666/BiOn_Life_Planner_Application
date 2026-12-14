import * as React from 'react';
import { Check, Plus, X } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import { addCustomCategory, db, DEFAULT_SETTINGS } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getMergedCategories } from '@/src/lib/categories';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import type { AppLanguage, AppSettings, CustomCategoryScope } from '@/src/types/models';

const ADD_CUSTOM_SENTINEL = '__bion_add_custom__';

interface CategorySelectFieldProps {
  id: string;
  label: string;
  scope: CustomCategoryScope;
  value: string;
  onChange: (category: string) => void;
  language?: AppLanguage;
  extraValues?: string[];
  className?: string;
}

export function CategorySelectField({
  id,
  label,
  scope,
  value,
  onChange,
  language = 'en',
  extraValues = [],
  className,
}: CategorySelectFieldProps) {
  const t = getTranslations(language);
  const { data: liveSettings } = useLiveQuery<AppSettings>(
    async () => (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS,
    []
  );

  const [isAdding, setIsAdding] = React.useState(false);
  const [draftName, setDraftName] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const categories = React.useMemo(
    () =>
      getMergedCategories(scope, liveSettings?.customCategories, [
        ...extraValues,
        ...(value ? [value] : []),
      ]),
    [scope, liveSettings?.customCategories, extraValues, value]
  );

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    if (selected === ADD_CUSTOM_SENTINEL) {
      setDraftName('');
      setErrorMsg(null);
      setIsAdding(true);
      return;
    }
    onChange(selected);
  };

  const handleConfirmAdd = async () => {
    const trimmed = draftName.trim();
    if (!trimmed) {
      setErrorMsg(t.common.customCategoryPlaceholder);
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const saved = await addCustomCategory(scope, trimmed);
      onChange(saved);
      setIsAdding(false);
      setDraftName('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add category');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="mb-1.5">
          {label}
        </Label>
        {!isAdding ? (
          <button
            type="button"
            onClick={() => {
              setDraftName('');
              setErrorMsg(null);
              setIsAdding(true);
            }}
            aria-label={t.common.addCustomCategoryOption}
            className="mb-1.5 inline-flex items-center gap-0.5 text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>{t.common.add}</span>
          </button>
        ) : null}
      </div>

      <Select
        id={id}
        value={value}
        onChange={handleSelectChange}
        className={className}
      >
        {categories.map((catName) => (
          <option key={catName} value={catName}>
            {translateCategory(language, catName)}
          </option>
        ))}
        <option value={ADD_CUSTOM_SENTINEL}>{t.common.addCustomCategoryOption}</option>
      </Select>

      {isAdding ? (
        <div className="mt-2 rounded-xl border border-blue-500/30 bg-blue-500/[0.05] p-2.5 space-y-2">
          <Input
            type="text"
            value={draftName}
            onChange={(e) => {
              setDraftName(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleConfirmAdd();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setIsAdding(false);
              }
            }}
            placeholder={t.common.customCategoryPlaceholder}
            aria-label={t.common.customCategoryPlaceholder}
            maxLength={50}
            className="min-h-[40px]"
          />
          {errorMsg ? <p className="text-[11px] text-red-500">{errorMsg}</p> : null}
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsAdding(false);
                setErrorMsg(null);
              }}
              className="h-8 px-2.5 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              <span>{t.common.cancel}</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isSaving}
              onClick={() => void handleConfirmAdd()}
              className="h-8 px-2.5 text-xs"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{t.common.addCategoryBtn}</span>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
