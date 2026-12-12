(() => {
  const theme = window.boardTheme;
  theme.controls = {
    name: 'ポスターの共有設定',
    description: '制作中のポスターの保存期間と共有範囲を指定',
  };

  // One portrait and one square sample per poster, independent of actual exports.
  const dates = [
    ['12/09 14:32', '12/05 16:35'],
    ['12/06 09:45', '12/09 11:08'],
    ['12/08 16:45', '12/04 10:42'],
    ['12/07 17:12', '12/08 10:00'],
    ['12/04 14:29', '12/07 12:00'],
    ['12/06 15:24', '12/05 13:09'],
  ];
  theme.records = {
    title: 'ポスターの制作履歴',
    columns: ['作品名', 'サイズ', '形式', '制作日時'],
    rowIcon: 'layers',
    groups: [{ name: '縦長' }, { name: '正方形' }],
    rows: Object.values(theme.scenes).flatMap((scene, i) => {
      const name = String(i + 1).padStart(2, '0') + ' ' + scene;
      return [
        [name, '1440 × 2000 px', 1, dates[i][0]],
        [name, '1440 × 1440 px', 2, dates[i][1]],
      ];
    }),
  };
})();
