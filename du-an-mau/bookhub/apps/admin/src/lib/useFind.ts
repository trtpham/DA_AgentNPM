import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/** Từ khóa của danh sách, lấy từ địa chỉ trang để ô tìm nhanh mở đúng chỗ. */
export function useFind(onChange?: () => void) {
  const [params, setParams] = useSearchParams();
  const wanted = params.get('tim') ?? '';
  const [draft, setDraft] = useState(wanted);
  useEffect(() => {
    setDraft(wanted);
    onChange?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  return { q: wanted, field: { value: draft, onChange: (event: { target: { value: string } }) => setDraft(event.target.value), onSearch: (value: string) => setParams(value.trim() ? { tim: value.trim() } : {}) } };
}
