/**
 * useFormModal<T> — 表单弹窗状态管理 Hook
 *
 * 原理: 用 useReducer 而非多个 useState 管理弹窗状态,
 * 保证 visibility 和 editingRecord 的原子性更新 —
 * 不可能同时出现 open=true, editingRecord=undefined 的非法状态。
 *
 * 状态机:
 *   closed → create (open, record=null)
 *   closed → edit   (open, record=T)
 *   create → closed
 *   edit   → closed
 *
 * @example
 * const { open, editingRecord, isEdit, openCreate, openEdit, close, submit } =
 *   useFormModal<API.RuleListItem>();
 */

import { useCallback, useReducer } from 'react';

interface FormModalState<T> {
  open: boolean;
  editingRecord: T | null;
}

type FormModalAction<T> =
  | { type: 'OPEN_CREATE' }
  | { type: 'OPEN_EDIT'; record: T }
  | { type: 'CLOSE' };

function formModalReducer<T>(
  state: FormModalState<T>,
  action: FormModalAction<T>,
): FormModalState<T> {
  switch (action.type) {
    case 'OPEN_CREATE':
      return { open: true, editingRecord: null };
    case 'OPEN_EDIT':
      return { open: true, editingRecord: action.record };
    case 'CLOSE':
      return { open: false, editingRecord: null };
    default:
      return state;
  }
}

const initialState = { open: false, editingRecord: null };

export function useFormModal<T>() {
  const [state, dispatch] = useReducer(formModalReducer<T>, initialState);

  const openCreate = useCallback(() => dispatch({ type: 'OPEN_CREATE' }), []);
  const openEdit = useCallback(
    (record: T) => dispatch({ type: 'OPEN_EDIT', record }),
    [],
  );
  const close = useCallback(() => dispatch({ type: 'CLOSE' }), []);

  return {
    /** 弹窗是否打开 */
    open: state.open,
    /** 正在编辑的记录 (null 表示创建模式) */
    editingRecord: state.editingRecord,
    /** 是否为编辑模式 */
    isEdit: state.editingRecord !== null,
    /** 打开创建弹窗 */
    openCreate,
    /** 打开编辑弹窗 (传入当前行记录) */
    openEdit,
    /** 关闭弹窗并重置状态 */
    close,
  };
}
