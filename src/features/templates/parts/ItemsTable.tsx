import type { DragEvent } from 'react';
import { Plus } from 'lucide-react';
import type { ColumnKey, DocumentLabels, InvoiceDoc, LineItem } from '@/types/document';
import type { DocumentTotals } from '@/lib/totals';
import type { TemplateConfig } from '@/types/template';
import { formatPercent, formatQuantity, formatNumber } from '@/lib/money';
import { cn } from '@/lib/cn';
import type { DocChangeHandler } from '../editTypes';
import { addItemAfter, addItemAtEnd, moveItem, removeItem, updateItem } from '../mutations';
import { Field } from './Field';
import { LabelText } from './LabelText';
import { NumberField } from './NumberField';
import { RowControls } from './RowControls';

export interface ItemsTableProps {
  doc: InvoiceDoc;
  template: TemplateConfig;
  items: LineItem[];
  startIndex: number;
  totals: DocumentTotals;
  editable: boolean;
  onChange?: DocChangeHandler;
}

type ColumnDef = { key: 'description' | 'qty' | 'rate' | ColumnKey; labelKey: keyof DocumentLabels; numeric: boolean };

const EDITABLE_KEYS = new Set(['description', 'hsn', 'sku', 'qty', 'rate', 'discount', 'tax']);

/**
 * The line items table. Long descriptions wrap inside a fixed-width description column,
 * so they never overlap the amount column. Every cell edits in place.
 */
export function ItemsTable({ doc, template, items, startIndex, totals, editable, onChange }: ItemsTableProps) {
  const { labels, columns, currency } = doc;
  const colDefs: ColumnDef[] = [{ key: 'description', labelKey: 'description', numeric: false }];
  const addCol = (key: ColumnDef['key'], labelKey: keyof DocumentLabels, numeric: boolean) =>
    colDefs.push({ key, labelKey, numeric });
  if (columns.sku) addCol('sku', 'sku', false);
  if (columns.hsn) addCol('hsn', 'hsn', false);
  addCol('qty', 'qty', true);
  addCol('rate', 'rate', true);
  if (columns.discount) addCol('discount', 'discount', true);
  if (columns.tax) addCol('tax', 'tax', true);
  if (columns.amount) addCol('amount', 'amount', true);
  const lastEditableIndex = (() => {
    for (let i = colDefs.length - 1; i >= 0; i -= 1) {
      if (EDITABLE_KEYS.has(colDefs[i]?.key ?? '')) return i;
    }
    return 0;
  })();

  const addAfter = (absoluteIndex: number) => {
    if (!onChange) return;
    onChange((d) => addItemAfter(d, absoluteIndex));
  };
  const removeAt = (absoluteIndex: number) => {
    if (!onChange) return;
    onChange((d) => removeItem(d, absoluteIndex));
  };
  const move = (from: number, to: number) => {
    if (!onChange) return;
    onChange((d) => moveItem(d, from, to));
  };

  const setField = (absoluteIndex: number, item: LineItem, patch: Partial<LineItem>, field: string) => {
    if (!onChange) return;
    onChange((d) => updateItem(d, absoluteIndex, patch), `item.${item.id}.${field}`);
  };

  return (
    <div className={cn('if-table-wrap', `if-table--${template.tableStyle}`)}>
      <table className={cn('if-items', `if-items--${template.layout}`)} data-variant={template.variant}>
        <colgroup>
          <col className="if-col-desc" />
          {colDefs.slice(1).map((col) => (
            <col key={col.key} className={`if-col if-col-${col.key}`} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {colDefs.map((col) => (
              <th key={col.key} scope="col" className={cn(`if-th if-c-${col.key}`, col.numeric && 'if-num')}>
                <LabelText labelKey={col.labelKey} labels={labels} editable={editable} onChange={onChange} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr className="if-empty-row">
              <td colSpan={colDefs.length}>{editable ? 'No items yet. Use Add item below.' : 'No items'}</td>
            </tr>
          ) : null}
          {items.map((item, localIndex) => {
            const absoluteIndex = startIndex + localIndex;
            const line = totals.lines[absoluteIndex];
            const rowDropProps =
              editable && onChange
                ? {
                    onDragOver: (event: DragEvent<HTMLTableRowElement>) => event.preventDefault(),
                    onDrop: (event: DragEvent<HTMLTableRowElement>) => {
                      event.preventDefault();
                      const from = Number.parseInt(event.dataTransfer.getData('text/plain'), 10);
                      if (Number.isInteger(from)) move(from, absoluteIndex);
                    },
                  }
                : {};
            return (
              <tr key={item.id} data-row-index={absoluteIndex} {...rowDropProps}>
                {colDefs.map((col, colIndex) => {
                  const isLastCell = colIndex === lastEditableIndex;
                  const aria = `Item ${absoluteIndex + 1} ${labels[col.labelKey] || col.key}`;
                  const enterProps = { tableField: true, isLastCell, onEnterLast: () => addAfter(absoluteIndex) };
                  if (col.key === 'description') {
                    return (
                      <td key={col.key} className="if-td if-c-description" data-col={colIndex}>
                        {editable && onChange ? (
                          <Field
                            value={item.description}
                            onChange={(next) => setField(absoluteIndex, item, { description: next.replace(/\r?\n/g, ' ') }, 'description')}
                            ariaLabel={aria}
                            placeholder="Item or work description"
                            multiline
                            maxLength={400}
                            {...enterProps}
                          />
                        ) : (
                          <span className="if-text if-desc-text">{item.description}</span>
                        )}
                        {editable && onChange ? (
                          <RowControls
                            rowIndex={absoluteIndex}
                            rowCount={doc.items.length}
                            onInsertAfter={addAfter}
                            onRemove={removeAt}
                            onMove={move}
                          />
                        ) : null}
                      </td>
                    );
                  }
                  if (col.key === 'sku' || col.key === 'hsn') {
                    return (
                      <td key={col.key} className={cn('if-td', `if-c-${col.key}`)} data-col={colIndex}>
                        {editable && onChange ? (
                          <Field
                            value={item[col.key]}
                            onChange={(next) => setField(absoluteIndex, item, { [col.key]: next }, col.key)}
                            ariaLabel={aria}
                            placeholder={col.key === 'hsn' ? 'HSN' : 'SKU'}
                            maxLength={col.key === 'hsn' ? 12 : 24}
                            uppercase
                            {...enterProps}
                          />
                        ) : (
                          <span className="if-text">{item[col.key]}</span>
                        )}
                      </td>
                    );
                  }
                  if (col.key === 'qty') {
                    return (
                      <td key={col.key} className="if-td if-c-qty if-num" data-col={colIndex}>
                        {editable && onChange ? (
                          <NumberField
                            value={item.quantity}
                            kind="quantity"
                            onValueChange={(next) => setField(absoluteIndex, item, { quantity: next }, 'quantity')}
                            ariaLabel={aria}
                            {...enterProps}
                          />
                        ) : (
                          <span className="if-text if-tnum">{formatQuantity(item.quantity)}</span>
                        )}
                      </td>
                    );
                  }
                  if (col.key === 'rate') {
                    return (
                      <td key={col.key} className="if-td if-c-rate if-num" data-col={colIndex}>
                        {editable && onChange ? (
                          <NumberField
                            value={item.ratePaise}
                            kind="currency"
                            currency={currency}
                            onValueChange={(next) => setField(absoluteIndex, item, { ratePaise: next }, 'ratePaise')}
                            ariaLabel={aria}
                            {...enterProps}
                          />
                        ) : (
                          <span className="if-text if-tnum">{formatNumber(item.ratePaise, currency)}</span>
                        )}
                      </td>
                    );
                  }
                  if (col.key === 'discount') {
                    return (
                      <td key={col.key} className="if-td if-c-discount if-num" data-col={colIndex}>
                        {editable && onChange ? (
                          <NumberField
                            value={item.discountPercent}
                            kind="percent"
                            onValueChange={(next) => setField(absoluteIndex, item, { discountPercent: next }, 'discountPercent')}
                            ariaLabel={aria}
                            {...enterProps}
                          />
                        ) : (
                          <span className="if-text if-tnum">{formatPercent(item.discountPercent)}</span>
                        )}
                      </td>
                    );
                  }
                  if (col.key === 'tax') {
                    return (
                      <td key={col.key} className="if-td if-c-tax if-num" data-col={colIndex}>
                        {editable && onChange ? (
                          <NumberField
                            value={item.taxPercent}
                            kind="percent"
                            onValueChange={(next) => setField(absoluteIndex, item, { taxPercent: next }, 'taxPercent')}
                            ariaLabel={aria}
                            {...enterProps}
                          />
                        ) : (
                          <span className="if-text if-tnum">{formatPercent(item.taxPercent)}</span>
                        )}
                      </td>
                    );
                  }
                  return (
                    <td key={col.key} className="if-td if-c-amount if-num" data-col={colIndex}>
                      <span className="if-text if-tnum if-line-total">{formatNumber(line?.totalPaise ?? 0, currency)}</span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      {editable && onChange ? (
        <button
          type="button"
          className="if-add-item no-print"
          onClick={() => onChange((d) => addItemAtEnd(d))}
        >
          <Plus size={13} strokeWidth={1.5} aria-hidden />
          Add item
        </button>
      ) : null}
    </div>
  );
}
