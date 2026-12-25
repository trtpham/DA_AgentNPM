import { useQuery } from '@tanstack/react-query';
import { Badge, Button, Card, Empty, Flex, Input, List, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime } from '../lib/format';
import { useSave } from '../lib/hooks';
import type { ChatLine, ChatSummary } from '../lib/types';

export function Chats() {
  const [chosen, setChosen] = useState<ChatSummary>();
  const { data } = useQuery({ queryKey: ['chats'], queryFn: () => get<ChatSummary[]>('/admin/chat'), refetchInterval: 3_000 });
  return (
    <>
      <PageTitle title="Trò chuyện" />
      <Flex gap={16} align="stretch" style={{ height: 'calc(100vh - 190px)', minHeight: 420 }}>
        <Card style={{ width: 320, overflowY: 'auto' }} styles={{ body: { padding: 0 } }}>
          <List
            dataSource={data}
            locale={{ emptyText: <Empty description="Chưa có cuộc trò chuyện nào" /> }}
            renderItem={(chat) => (
              <List.Item style={{ padding: 0 }}>
                <button type="button" onClick={() => setChosen(chat)} aria-pressed={chat.userId === chosen?.userId} style={{ width: '100%', padding: '12px 16px', textAlign: 'left', cursor: 'pointer', border: 0, font: 'inherit', background: chat.userId === chosen?.userId ? '#eef2ef' : 'transparent' }}>
                  <Flex justify="space-between"><strong>{chat.name}</strong><Badge count={chat.unread} color="#b5412d" /></Flex>
                  <Typography.Text type="secondary" ellipsis style={{ display: 'block' }}>{chat.fromStaff && 'Bạn: '}{chat.last}</Typography.Text>
                </button>
              </List.Item>
            )}
          />
        </Card>
        <Card style={{ flex: 1 }} styles={{ body: { height: '100%', display: 'flex', flexDirection: 'column' } }}>
          {chosen ? <Thread key={chosen.userId} chat={chosen} /> : <Empty style={{ margin: 'auto' }} description="Chọn một khách để xem tin nhắn" />}
        </Card>
      </Flex>
    </>
  );
}

function Thread({ chat }: { chat: ChatSummary }) {
  const [body, setBody] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const { data } = useQuery({ queryKey: ['chat', chat.userId], queryFn: () => get<ChatLine[]>(`/admin/chat/${chat.userId}`), refetchInterval: 3_000 });
  const reply = useSave(() => send('post', `/admin/chat/${chat.userId}`, { body }), { success: '', refresh: ['chat', 'chats'], onDone: () => setBody('') });
  const count = data?.length ?? 0;
  useEffect(() => {
    // Chrome mới trả về Promise ở đây; nếu trả tiếp cho useEffect thì React coi là hàm dọn dẹp
    void end.current?.scrollIntoView({ block: 'end' });
  }, [count]);
  return (
    <>
      <Typography.Paragraph><strong>{chat.name}</strong> <Typography.Text type="secondary">{chat.email}</Typography.Text></Typography.Paragraph>
      <Flex vertical gap={8} style={{ flex: 1, overflowY: 'auto' }}>
        {data?.map((line) => (
          <div key={line.id} style={{ alignSelf: line.staff ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
            <div style={{ padding: '8px 14px', borderRadius: 14, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: line.staff ? '#1f4f4a' : '#eef2ef', color: line.staff ? '#fff' : undefined }}>{line.body}</div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>{formatTime(line.createdAt)}{line.staff && `, ${line.staff}`}</Typography.Text>
          </div>
        ))}
        <div ref={end} />
      </Flex>
      <Flex gap={8} style={{ marginTop: 12 }}>
        <Input value={body} onChange={(event) => setBody(event.target.value)} onPressEnter={() => body.trim() && reply.mutate(undefined)} placeholder="Trả lời khách" aria-label={`Trả lời ${chat.name}`} maxLength={1_000} />
        <Button type="primary" disabled={!body.trim()} loading={reply.isPending} onClick={() => reply.mutate(undefined)}>Gửi</Button>
      </Flex>
    </>
  );
}
