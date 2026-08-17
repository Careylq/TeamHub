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

// 动作类型: 三个互斥的动作, 对应状态机里的合法转移
type FormModalAction<T> =
  | { type: 'OPEN_CREATE' } // 打开"新建"弹窗
  | { type: 'OPEN_EDIT'; record: T } // 打开"编辑"弹窗 (带记录)
  | { type: 'CLOSE' }; // 关闭

/**
 * ★ 为什么用 useReducer 而不是多个 useState (面试要点):
 * - 弹窗有两个关联状态: open 和 editingRecord
 * - 用两个 useState 时, 可能出现"open=true 但 record=undefined"的非法中间态
 *   (两次 setState 之间 React 可能批处理也可能不批, 状态可能短暂不一致)
 * - useReducer: 一次 dispatch 通过纯函数同时产生新状态 → 原子性, 不存在非法中间态
 * - 这是"状态机模式"在前端状态管理中的应用: 状态转移是显式枚举的
 */
function formModalReducer<T>(
  state: FormModalState<T>,
  action: FormModalAction<T>,
): FormModalState<T> {
  switch (action.type) {
    case 'OPEN_CREATE':
      // 新建: 打开 + 清空记录
      return { open: true, editingRecord: null };
    case 'OPEN_EDIT':
      // 编辑: 打开 + 记录当前行
      return { open: true, editingRecord: action.record };
    case 'CLOSE':
      // 关闭: 重置两个字段
      return { open: false, editingRecord: null };
    default:
      return state;
  }
}

const initialState = { open: false, editingRecord: null };

export function useFormModal<T>() {
  // useReducer: (reducer, 初始状态) → [state, dispatch]
  const [state, dispatch] = useReducer(formModalReducer<T>, initialState);

  // useCallback 稳定函数引用: 传给子组件/事件时避免不必要的重渲染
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
    /** 是否为编辑模式 (record 非空) */
    isEdit: state.editingRecord !== null,
    /** 打开创建弹窗 */
    openCreate,
    /** 打开编辑弹窗 (传入当前行记录) */
    openEdit,
    /** 关闭弹窗并重置状态 */
    close,
  };
}
