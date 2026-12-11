export default function (app) {
  app.get('/report/start', function (req, res) {
    res.render('report/start', {
      draftExpired: req.query.expired === '1',
    });
  });
}
