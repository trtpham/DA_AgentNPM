interface Note {
  id: number;
  text: string;
  tone: 'tot' | 'loi';
}

/** Dòng báo ngắn ở góc màn hình. */
export function useNotes() {
  const notes = useState<Note[]>('notes', () => []);
  const show = (text: string, tone: Note['tone'] = 'tot') => {
    const id = Date.now() + Math.random();
    notes.value = [...notes.value.slice(-2), { id, text, tone }];
    setTimeout(() => {
      notes.value = notes.value.filter((note) => note.id !== id);
    }, 4_500);
  };
  const run = async <T>(action: () => Promise<T>, done?: string): Promise<T | undefined> => {
    try {
      const result = await action();
      if (done) show(done);
      return result;
    } catch (error) {
      show(errorText(error), 'loi');
      return undefined;
    }
  };
  return { notes, show, run };
}
