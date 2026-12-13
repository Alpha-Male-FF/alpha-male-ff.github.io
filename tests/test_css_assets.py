"""Prevent a source-file mixup from silently disabling shipped styles."""
import pathlib,re,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
class StylesheetAssetTests(unittest.TestCase):
    def test_stylesheets_do_not_contain_javascript(self):
        for path in ROOT.glob('*.css'):
            with self.subTest(path=path.name):
                self.assertIsNone(re.search(r'^\s*(?:const|let|function)\s+\w+',path.read_text(),re.M))
    def test_forecast_layout_is_in_generated_styles(self):
        generated=(ROOT/'research.css').read_text()
        for selector in ['.hqBracket{display:grid','.hqViews{display:flex','.hqMetrics{display:grid','.hqTeamShort']:
            self.assertIn(selector,generated)
