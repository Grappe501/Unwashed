"""Regression for DocTemplate's explicit lang override; exercise real pinned ReportLab."""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys
from pypdf import PdfReader
from reportlab.platypus import SimpleDocTemplate,Paragraph
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from importlib.util import spec_from_file_location,module_from_spec
spec=spec_from_file_location("publish_pdfs",Path(__file__).resolve().parents[1]/"publish-pdfs.py")
module=module_from_spec(spec)
spec.loader.exec_module(module)
with TemporaryDirectory() as directory:
    for lang in (None,"fr-FR"):
        path=Path(directory)/("metadata-"+str(lang)+".pdf")
        SimpleDocTemplate(str(path),title="Language regression",keywords="2026-12-07",invariant=1,lang=lang).build([Paragraph("Metadata regression")],canvasmaker=module.english_canvas)
        reader=PdfReader(path)
        assert reader.trailer["/Root"].get("/Lang")=="en-US",lang
        assert reader.metadata.title=="Language regression"
        assert "2026-12-07" in reader.metadata.keywords
print("UE-058: real DocTemplate language override regression passed")
