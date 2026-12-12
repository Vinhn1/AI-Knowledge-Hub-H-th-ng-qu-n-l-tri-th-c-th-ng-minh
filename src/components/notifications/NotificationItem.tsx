import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileClock,
  FolderKey,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import type { NotificationItem as NotificationEntity, NotificationType } from '../../types/entities';
import { formatNotificationTime } from '../../services/notificationService';

interface NotificationItemProps {
  item: NotificationEntity;
  workspaceName?: string;
  mobile?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onOpen: (item: NotificationEntity) => void;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
  onRespondAction?: (id: string, accept: boolean) => void;
  onRetryDoc?: (docId: string, notifId: string) => void;
  itemRef?: (el: HTMLButtonElement | null) => void;
}

function getTypeVisual(loai: NotificationType) {
  switch (loai) {
    case 'xu_ly_xong':
      return {
        Icon: CheckCircle2,
        circleClass:
          'bg-[#E6ECF0] text-[#283E50] dark:bg-[#293844] dark:text-[#AAC4D6]',
      };
    case 'xu_ly_loi':
      return {
        Icon: AlertTriangle,
        circleClass:
          'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]',
      };
    case 'cap_nhat_phien_ban':
      return {
        Icon: FileClock,
        circleClass:
          'bg-[#F5EBD4] text-[#8B5E1A] dark:bg-[#463823] dark:text-[#E2C28A]',
      };
    case 'goi_y_phan_loai':
      // Không dùng màu tím — giữ bảng màu kem ấm & đỏ son
      return {
        Icon: Sparkles,
        circleClass:
          'bg-[#F7EFE1] text-[#A62A1E] dark:bg-[#453328] dark:text-[#E98A7B]',
      };
    case 'loi_moi':
      return {
        Icon: UserPlus,
        circleClass:
          'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]',
      };
    case 'chia_se_kho':
      return {
        Icon: FolderKey,
        circleClass:
          'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]',
      };
    case 'doi_vai_tro':
      return {
        Icon: ShieldCheck,
        circleClass:
          'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]',
      };
    case 'he_thong':
      return {
        Icon: Info,
        circleClass:
          'bg-[#EFE9DC] text-[#534C43] dark:bg-[#413A33] dark:text-[#D5CBB9]',
      };
  }
}

export function NotificationItemRow({
  item,
  workspaceName,
  mobile = false,
  selectable = false,
  selected = false,
  onToggleSelect,
  onOpen,
  onMarkRead,
  onDelete,
  onRespondAction,
  onRetryDoc,
  itemRef,
}: NotificationItemProps) {
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const { Icon, circleClass } = getTypeVisual(item.loai);

  const isUnread = !item.daDoc;
  const relativeTime = formatNotificationTime(item.thoiGian);

  const supportsAcceptDecline =
    item.loai === 'loi_moi' ||
    (item.loai === 'he_thong' &&
      (item.doiTuong?.type === 'join_request' || item.doiTuong?.type === 'user'));

  const isActionPending =
    supportsAcceptDecline && (!item.trangThaiHanhDong || item.trangThaiHanhDong === 'cho');

  const canRetryErrorDoc =
    item.loai === 'xu_ly_loi' &&
    item.doiTuong?.type === 'document' &&
    item.trangThaiHanhDong !== 'da_chap_nhan';

  const handleActionClick = (accept: boolean) => {
    if (!onRespondAction) return;
    onRespondAction(item.id, accept);
    setFeedbackBanner(accept ? 'Đã chấp nhận' : 'Đã từ chối');
  };

  const handleRetryClick = () => {
    if (!onRetryDoc || !item.doiTuong?.id) return;
    onRetryDoc(item.doiTuong.id, item.id);
    setFeedbackBanner('Đã gửi vào hàng đợi thử lại');
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0, overflow: 'hidden' }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      data-testid={`notification-item-${item.id}`}
      data-unread={isUnread ? 'true' : 'false'}
      className={`group relative border-b border-[#EFE7D8] dark:border-[#433B34] last:border-b-0 transition-colors duration-200 ${
        isUnread
          ? 'bg-[#FBF1EC] dark:bg-[#43312B] border-l-[3px] border-l-[#A62A1E] dark:border-l-[#D4493A]'
          : 'bg-transparent hover:bg-[#F5EFE3]/70 dark:hover:bg-[#3F3730]/80 border-l-[3px] border-l-transparent'
      }`}
    >
      <div
        className={`flex items-start gap-3 ${
          mobile ? 'px-4 py-3.5 min-h-[80px]' : 'px-3.5 py-3 min-h-[72px]'
        }`}
      >
        {selectable && (
          <label className="pt-2 shrink-0 flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect?.(item.id)}
              aria-label={`Chọn thông báo ${item.tieuDe}`}
              className="w-4 h-4 rounded border-[#C9BEA8] dark:border-[#5D534A] accent-[#A62A1E] cursor-pointer"
            />
          </label>
        )}

        {/* Biểu tượng loại thông báo (36px tròn) */}
        <div
          aria-hidden="true"
          className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${circleClass}`}
        >
          <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
        </div>

        {/* Nội dung chính + Hành động nhanh */}
        <div className="min-w-0 flex-1">
          <button
            ref={itemRef}
            type="button"
            onClick={() => onOpen(item)}
            className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]/40 rounded-md cursor-pointer"
          >
            <p
              className={`text-[14px] leading-[1.35] truncate ${
                isUnread
                  ? 'font-semibold text-[#1E1A16] dark:text-[#F5EFE4]'
                  : 'font-medium text-[#4A433A] dark:text-[#CFC5B6]'
              }`}
            >
              {item.tieuDe}
            </p>
            <p
              className={`text-[13px] leading-[1.45] line-clamp-2 break-words mt-0.5 ${
                isUnread
                  ? 'text-[#524940] dark:text-[#DDD3C4]'
                  : 'text-[#6F665B] dark:text-[#AEA496]'
              }`}
            >
              {item.moTa}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 min-w-0 text-[12px] text-[#7A7064] dark:text-[#A59B8D]">
              {workspaceName && (
                <span className="inline-flex items-center min-w-0 max-w-[175px] truncate px-1.5 py-0.5 rounded bg-[#F1E8D8] dark:bg-[#463E36] text-[#5B5247] dark:text-[#D5CBB9] text-[11.5px] leading-tight">
                  <span className="truncate">{workspaceName}</span>
                </span>
              )}
              {workspaceName && (
                <span aria-hidden="true" className="shrink-0">
                  ·
                </span>
              )}
              <span className="shrink-0 whitespace-nowrap">{relativeTime}</span>
            </div>
          </button>

          {/* Nút hành động ngay trong mục (desktop) */}
          {!mobile && isActionPending && onRespondAction && (
            <div className="flex items-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => handleActionClick(true)}
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#D4493A] dark:hover:bg-[#BE3C2E] text-[#FFFDF8] text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 shrink-0" />
                Chấp nhận
              </button>
              <button
                type="button"
                onClick={() => handleActionClick(false)}
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-[#D8CCB7] dark:border-[#594F45] bg-[#FFFDF8] dark:bg-[#352E28] hover:bg-[#F3ECE0] dark:hover:bg-[#443B34] text-[#463F37] dark:text-[#E5DCCD] text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Từ chối
              </button>
            </div>
          )}

          {!mobile && !isActionPending && supportsAcceptDecline && item.trangThaiHanhDong && (
            <div className="mt-2">
              <span
                className={`inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded-md ${
                  item.trangThaiHanhDong === 'da_chap_nhan'
                    ? 'bg-[#E6ECF0] text-[#283E50] dark:bg-[#293844] dark:text-[#AAC4D6]'
                    : 'bg-[#EFE9DC] text-[#665D52] dark:bg-[#413A33] dark:text-[#BDB3A4]'
                }`}
              >
                <Check className="w-3 h-3" />
                {feedbackBanner ??
                  (item.trangThaiHanhDong === 'da_chap_nhan' ? 'Đã chấp nhận' : 'Đã từ chối')}
              </span>
            </div>
          )}

          {!mobile && canRetryErrorDoc && onRetryDoc && (
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={handleRetryClick}
                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-[#D8B4AE] dark:border-[#7B443D] bg-[#FFFDF8] dark:bg-[#3E2C28] hover:bg-[#F8E9E4] dark:hover:bg-[#523530] text-[#A62A1E] dark:text-[#F0A095] text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 shrink-0" />
                Thử lại
              </button>
            </div>
          )}

          {!mobile && item.loai === 'xu_ly_loi' && item.trangThaiHanhDong === 'da_chap_nhan' && (
            <div className="mt-2">
              <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded-md bg-[#E6ECF0] text-[#283E50] dark:bg-[#293844] dark:text-[#AAC4D6]">
                <Check className="w-3 h-3" />
                {feedbackBanner ?? 'Đang xử lý lại'}
              </span>
            </div>
          )}
        </div>

        {/* Cột phải: chấm đỏ chưa đọc + nút Đánh dấu đã đọc / Xóa khi rê chuột */}
        <div className="shrink-0 flex flex-col items-end justify-between self-stretch gap-1 pl-0.5">
          <div className="flex items-center gap-0.5">
            {isUnread && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkRead(item.id);
                }}
                title="Đánh dấu đã đọc"
                aria-label={`Đánh dấu đã đọc ${item.tieuDe}`}
                className={`${
                  mobile
                    ? 'w-11 h-11 opacity-100'
                    : 'w-7 h-7 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                } rounded-full flex items-center justify-center text-[#5C5348] dark:text-[#C5BCAE] hover:bg-[#EDE4D3] dark:hover:bg-[#4B4239] hover:text-[#1E1A16] dark:hover:text-[#F5EFE4] transition-all cursor-pointer`}
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              title="Xóa thông báo"
              aria-label={`Xóa thông báo ${item.tieuDe}`}
              className={`${
                mobile
                  ? 'w-11 h-11 opacity-100'
                  : 'w-7 h-7 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
              } rounded-full flex items-center justify-center text-[#786E62] dark:text-[#A59B8D] hover:bg-[#F4DFDA] dark:hover:bg-[#53332E] hover:text-[#A62A1E] dark:hover:text-[#F09A8E] transition-all cursor-pointer`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {isUnread && (
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-[#A62A1E] dark:bg-[#D4493A] mr-1.5 mb-1 shrink-0"
            />
          )}
        </div>
      </div>

      {/* Hàng nút hành động toàn chiều rộng trên mobile (đảm bảo ≥44px và không xuống dòng giữa từ) */}
      {mobile && isActionPending && onRespondAction && (
        <div className="flex items-center gap-2.5 px-4 pb-3.5 pl-[64px]">
          <button
            type="button"
            onClick={() => handleActionClick(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#D4493A] dark:hover:bg-[#BE3C2E] text-[#FFFDF8] text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4 shrink-0" />
            Chấp nhận
          </button>
          <button
            type="button"
            onClick={() => handleActionClick(false)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#D8CCB7] dark:border-[#594F45] bg-[#FFFDF8] dark:bg-[#352E28] hover:bg-[#F3ECE0] dark:hover:bg-[#443B34] text-[#463F37] dark:text-[#E5DCCD] text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Từ chối
          </button>
        </div>
      )}

      {mobile && !isActionPending && supportsAcceptDecline && item.trangThaiHanhDong && (
        <div className="px-4 pb-3 pl-[64px]">
          <span
            className={`inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded-md ${
              item.trangThaiHanhDong === 'da_chap_nhan'
                ? 'bg-[#E6ECF0] text-[#283E50] dark:bg-[#293844] dark:text-[#AAC4D6]'
                : 'bg-[#EFE9DC] text-[#665D52] dark:bg-[#413A33] dark:text-[#BDB3A4]'
            }`}
          >
            <Check className="w-3 h-3" />
            {feedbackBanner ??
              (item.trangThaiHanhDong === 'da_chap_nhan' ? 'Đã chấp nhận' : 'Đã từ chối')}
          </span>
        </div>
      )}

      {mobile && canRetryErrorDoc && onRetryDoc && (
        <div className="flex items-center gap-2 px-4 pb-3.5 pl-[64px]">
          <button
            type="button"
            onClick={handleRetryClick}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#D8B4AE] dark:border-[#7B443D] bg-[#FFFDF8] dark:bg-[#3E2C28] hover:bg-[#F8E9E4] dark:hover:bg-[#523530] text-[#A62A1E] dark:text-[#F0A095] text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            Thử lại
          </button>
        </div>
      )}

      {mobile && item.loai === 'xu_ly_loi' && item.trangThaiHanhDong === 'da_chap_nhan' && (
        <div className="px-4 pb-3 pl-[64px]">
          <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded-md bg-[#E6ECF0] text-[#283E50] dark:bg-[#293844] dark:text-[#AAC4D6]">
            <Check className="w-3 h-3" />
            {feedbackBanner ?? 'Đang xử lý lại'}
          </span>
        </div>
      )}
    </motion.div>
  );
}
