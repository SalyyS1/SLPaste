use crate::i18n::keys::ClipboardMenuKey as Key;

pub fn label(key: Key) -> &'static str {
    match key {
        Key::Paste => "Dán",
        Key::PasteAsPlainText => "Dán văn bản thuần",
        Key::PasteAsPath => "Dán đường dẫn",
        Key::Copy => "Sao chép",
        Key::SaveImage => "Lưu hình ảnh",
        Key::OpenLink => "Mở liên kết",
        Key::SendEmail => "Gửi email",
        Key::RevealInFinder => "Hiện trong Finder",
        Key::RevealInExplorer => "Hiện trong Explorer",
        Key::Favorite => "Yêu thích",
        Key::Unfavorite => "Bỏ yêu thích",
        Key::PinItem => "Ghim lên đầu",
        Key::UnpinItem => "Bỏ ghim",
        Key::MoveToGroup => "Chuyển vào nhóm",
        Key::AddNote => "Thêm ghi chú",
        Key::EditNote => "Sửa ghi chú",
        Key::Delete => "Xóa",
    }
}
