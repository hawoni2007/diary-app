require('dotenv').config({ quiet: true });
const express = require('express');
const path = require('path');
const { ObjectId } = require('mongodb');
const diaries = require('./db');
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use(express.static(path.join(__dirname, 'public')));

function validate(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const content = typeof body?.content === 'string' ? body.content.trim() : '';
  if (!title || !content || title.length > 100 || content.length > 5000) return null;
  return { title, content };
}
app.param('id', (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) return res.status(400).json({ message: '잘못된 일기 ID입니다.' });
  req.entryId = new ObjectId(id);
  next();
});
// Read: 최신순 목록
app.get('/api/diaries', async (req, res) => {
  res.json(await (await diaries()).find({}).sort({ createdAt: -1, _id: -1 }).toArray());
});
// Create: 새 일기 저장
app.post('/api/diaries', async (req, res) => {
  const data = validate(req.body);
  if (!data) return res.status(400).json({ message: '제목(1~100자)과 내용(1~5000자)을 입력하세요.' });
  const entry = { ...data, createdAt: new Date(), updatedAt: new Date() };
  const result = await (await diaries()).insertOne(entry);
  res.status(201).json({ ...entry, _id: result.insertedId });
});
// Update: ID에 해당하는 일기의 제목과 내용 수정
app.put('/api/diaries/:id', async (req, res) => {
  const data = validate(req.body);
  if (!data) return res.status(400).json({ message: '제목(1~100자)과 내용(1~5000자)을 입력하세요.' });
  const result = await (await diaries()).updateOne({ _id: req.entryId }, { $set: { ...data, updatedAt: new Date() } });
  if (!result.matchedCount) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
  res.json({ message: '수정되었습니다.' });
});
// Delete: ID에 해당하는 일기 삭제
app.delete('/api/diaries/:id', async (req, res) => {
  const result = await (await diaries()).deleteOne({ _id: req.entryId });
  if (!result.deletedCount) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
  res.json({ message: '삭제되었습니다.' });
});
app.use('/api', (req, res) => res.status(404).json({ message: '존재하지 않는 API입니다.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  // DB 연결 문자열이나 내부 오류 정보를 브라우저에 노출하지 않음
  if (error.status === 400 || error.status === 413) return res.status(error.status).json({ message: '요청 형식 또는 크기가 올바르지 않습니다.' });
  console.error('Diary API error:', error.name);
  res.status(500).json({ message: '서버 오류입니다. DB 연결 설정을 확인하세요.' });
});
if (require.main === module) app.listen(process.env.PORT || 3000, () => console.log('Diary server started'));
module.exports = app;
