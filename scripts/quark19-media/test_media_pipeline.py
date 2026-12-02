import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from PIL import Image
import arxiv_digest
import daily_shorts
import generate_quant_visuals
import social_packager
import youtube_uploader


class TestBootstrapMediaPipeline(unittest.TestCase):
    def setUp(self):
        self.sample_market = {
            "date": "2026-11-11",
            "eur_usd": 1.1214,
            "usd_try": 50.22,
            "usd_jpy": 158.18,
            "btc": 73891.0,
            "btc_chg": -0.67,
            "eth": 2053.0,
            "eth_chg": -2.18,
            "spx": 7520.9,
            "spx_chg": 0.85,
            "dax": 26529.0,
            "dax_chg": 0.42,
            "bist": 10240.5,
            "bist_chg": 1.32,
            "nikkei": 39100.0,
            "nikkei_chg": -0.15,
            "us10y": 4.28,
            "us10y_chg": 0.02,
            "vix": 14.95,
            "vix_chg": -2.10,
        }

    def test_8_language_fallback_scripts_and_seo_metadata(self):
        self.assertEqual(len(daily_shorts.VOICE_PROFILES), 8)
        self.assertIn("hi", daily_shorts.VOICE_PROFILES)
        for model in daily_shorts.FREE_OPENROUTER_MODELS:
            self.assertTrue(model.endswith(":free"))

        for lang in daily_shorts.VOICE_PROFILES.keys():
            script = daily_shorts.build_script(lang, self.sample_market)
            self.assertIn("nurfinans.com", script)
            self.assertGreater(len(script), 40)

        sanitized = daily_shorts.sanitize_algorithm_safe_text(
            "Guaranteed 100x secret inside — buy immediately for financial advice"
        )
        self.assertNotIn("guaranteed", sanitized.lower())
        self.assertNotIn("100x", sanitized.lower())

        meta_en = daily_shorts.build_seo_metadata("en", self.sample_market)
        meta_tr = daily_shorts.build_seo_metadata("tr", self.sample_market)
        self.assertLessEqual(len(meta_en["title"]), 100)
        self.assertIn("#Shorts", meta_en["title"])
        self.assertIn("BIST 100", meta_tr["title"])

    def test_render_cards_shorts_landscape_square_and_split3_cmd(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            shorts_png = os.path.join(tmpdir, "shorts.png")
            land_png = os.path.join(tmpdir, "landscape.png")
            sq_png = os.path.join(tmpdir, "square.png")
            daily_shorts.render_data_card("en", self.sample_market, shorts_png, aspect="shorts")
            daily_shorts.render_data_card("tr", self.sample_market, land_png, aspect="landscape")
            daily_shorts.render_data_card("hi", self.sample_market, sq_png, aspect="square")
            with Image.open(shorts_png) as s_img:
                self.assertEqual(s_img.size, (1080, 1920))
            with Image.open(land_png) as l_img:
                self.assertEqual(l_img.size, (1920, 1080))
            with Image.open(sq_png) as q_img:
                self.assertEqual(q_img.size, (1080, 1080))

        split_cmd = daily_shorts.build_split3_ffmpeg_cmd(
            "/tmp/in.mp4", "/tmp/9x16.mp4", "/tmp/16x9.mp4", "/tmp/1x1.mp4"
        )
        self.assertIn("split=3", " ".join(split_cmd))

    def test_log_returns_and_mathematica_script_exists(self):
        rets = generate_quant_visuals.log_returns([100.0, 105.0, 102.0])
        self.assertEqual(len(rets), 2)
        wl_path = os.path.join(os.path.dirname(__file__), "mathematica_quant.wl")
        self.assertTrue(os.path.exists(wl_path))

    def test_youtube_uploader_dry_run_bundle(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            fake_mp4 = os.path.join(tmpdir, "test.mp4")
            meta_json = os.path.join(tmpdir, "meta_en.json")
            with open(fake_mp4, "wb") as vf:
                vf.write(b"ftypmp42")
            with open(meta_json, "w", encoding="utf-8") as mf:
                json.dump(daily_shorts.build_seo_metadata("en", self.sample_market), mf)
            bundle = youtube_uploader.validate_upload_bundle(fake_mp4, meta_json, privacy="unlisted")
            self.assertEqual(bundle["body"]["status"]["privacyStatus"], "unlisted")
            self.assertFalse(bundle["body"]["status"]["selfDeclaredMadeForKids"])

    def test_arxiv_atom_parser(self):
        sample_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<feed xmlns="http://www.w3.org/2005/Atom">'
            "<entry><id>http://arxiv.org/abs/2611.00001</id><published>2026-11-11T00:00:00Z</published>"
            "<title>Stochastic Volatility Jump Regimes</title><summary>Quant study on SPX options.</summary>"
            "<author><name>Jane Doe</name></author><category term=\"q-fin.RM\"/></entry></feed>"
        )
        papers = arxiv_digest.parse_arxiv_atom(sample_xml)
        self.assertEqual(len(papers), 1)
        self.assertEqual(papers[0]["title"], "Stochastic Volatility Jump Regimes")
        self.assertEqual(papers[0]["categories"], ["q-fin.RM"])

    def test_social_packager_bundle_and_sanitization(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            fake_mp4 = os.path.join(tmpdir, "nur_daily_tr.mp4")
            meta_json = os.path.join(tmpdir, "meta_tr.json")
            out_dir = os.path.join(tmpdir, "bundle")
            with open(fake_mp4, "wb") as vf:
                vf.write(b"ftypmp42")
            meta = {
                "lang": "tr",
                "title": "BIST 100 Guaranteed 100x Alert — THYAO",
                "description": "This is not financial advice; institutional BIST liquidity summary.",
                "tags": ["NURFinance", "BIST100", "THYAO"],
            }
            with open(meta_json, "w", encoding="utf-8") as mf:
                json.dump(meta, mf)
            res = social_packager.export_bundle_to_disk(fake_mp4, meta_json, out_dir, copy_video=False)
            self.assertTrue(os.path.exists(res["manifestPath"]))
            self.assertIn("tiktok", res["packages"])
            self.assertIn("youtube_shorts", res["packages"])
            self.assertIn("telegram", res["packages"])
            self.assertLessEqual(len(res["packages"]["x_twitter"]["caption"]), 280)
            self.assertNotIn("guaranteed", res["packages"]["tiktok"]["caption"].lower())
            self.assertTrue(res["packages"]["tiktok"]["tiktokApiV2InitPayload"]["post_info"]["is_aigc"])


if __name__ == "__main__":
    unittest.main()

