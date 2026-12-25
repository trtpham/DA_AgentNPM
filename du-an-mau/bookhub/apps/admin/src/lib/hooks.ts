import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { useState } from 'react';

/** Gửi thay đổi lên API, báo kết quả rồi tải lại các danh sách liên quan. */
export function useSave<Input, Output = unknown>(action: (input: Input) => Promise<Output>, { success, refresh, onDone }: { success: string | ((output: Output) => string); refresh: string[]; onDone?: (output: Output) => void }) {
  const { message } = App.useApp();
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: async (output) => {
      const text = typeof success === 'string' ? success : success(output);
      if (text) message.success(text);
      onDone?.(output);
      await Promise.all([...refresh, 'todo'].map((key) => client.invalidateQueries({ queryKey: [key] })));
    },
    onError: (error) => message.error(error.message, 5),
  });
}

export function usePage(size = 15) {
  const [page, setPage] = useState(1);
  return { page, size, reset: () => setPage(1), pagination: (total = 0) => ({ current: page, pageSize: size, total, onChange: setPage, showSizeChanger: false, showTotal: (count: number) => `${count} dòng` }) };
}
