import { Typography } from 'antd';
import type { ReactNode } from 'react';

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="page-title">
      <Typography.Title level={3} style={{ margin: 0 }}>{title}</Typography.Title>
      <div className="page-title-tools">{children}</div>
    </div>
  );
}
