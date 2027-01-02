import { createAction } from '@reduxjs/toolkit';

export const beginHistoryGroup = createAction('history/beginGroup');
export const endHistoryGroup = createAction('history/endGroup');