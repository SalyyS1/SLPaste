use crate::i18n::keys::CommandKey as Key;

pub fn label(key: Key) -> &'static str {
    match key {
        Key::DragSourceFilesMissing => "Tệp nguồn đang kéo không còn tồn tại",
        Key::DragImageMissing => "Tệp hình ảnh không còn tồn tại",
        Key::DragTextEmpty => "Nội dung văn bản đang trống",
        Key::ExternalUrlUnsupported => "Chỉ hỗ trợ mở liên kết bắt đầu bằng http hoặc https",
    }
}
