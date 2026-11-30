import React from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import MenuThumbnail from '../../components/MenuThumbnail';
import { formatCurrency } from '../../utils/formatters';
import { getMenuStatus, STATUS_TONE_CLASSES } from './posUtils';

export default function ProductCard({ menu, categories = [], quantityInCart = 0, onAdd }) {
  const status = getMenuStatus(menu);
  const categoryName =
    menu.category?.name ||
    categories.find((cat) => String(cat.id) === String(menu.category_id))?.name ||
    'Menu';

  return (
    <button
      type="button"
      onClick={() => {
        if (!status.disabled) onAdd(menu);
      }}
      aria-disabled={status.disabled}
      aria-label={`${menu.name}, ${formatCurrency(menu.price)}. ${status.label}.${
        status.disabled ? '' : ' Tekan Enter untuk menambah ke keranjang.'
      }`}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-white text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5D3825] focus-visible:ring-offset-2 ${
        status.disabled
          ? 'cursor-not-allowed border-[#EFE5D8] opacity-70'
          : 'cursor-pointer border-[#F0E6DA] hover:-translate-y-0.5 hover:border-[#8F593E] hover:shadow-lg hover:shadow-[#5D3825]/10'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF5EE]">
        <MenuThumbnail
          menu={menu}
          categories={categories}
          iconClassName="w-10 h-10 text-[#C8B2A1]"
        />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-bold shadow-xs backdrop-blur ${
              STATUS_TONE_CLASSES[status.tone]
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {status.label}
          </span>

          {quantityInCart > 0 && !status.disabled && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5D3825] px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
              <ShoppingBag className="h-3 w-3" />
              {quantityInCart}
            </span>
          )}
        </div>

        {status.disabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-[#2B1D16]/90 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
              {status.stock === 0 ? 'Stok Habis' : 'Tidak Tersedia'}
            </span>
          </div>
        )}

        {!status.disabled && (
          <span className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#5D3825] text-white shadow-md transition-transform group-hover:scale-105 group-active:scale-95">
            <Plus className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="block text-[15px] font-bold leading-snug text-[#2B1D16] line-clamp-1 group-hover:text-[#5D3825]">
            {menu.name}
          </span>
          <span className="shrink-0 rounded-full bg-[#FAF5EE] border border-[#EFE5D8] px-2 py-0.5 text-[10px] font-semibold text-[#7A6354]">
            {categoryName}
          </span>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#9A8477] line-clamp-2">
          {menu.description || 'Pilihan menu spesial'}
        </p>

        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="text-lg font-extrabold tracking-tight text-[#2B1D16]">
            {formatCurrency(menu.price)}
          </span>
          {status.stock !== null && status.stock > 0 && status.stock <= 5 && (
            <span className="text-[11px] font-semibold text-[#8F593E]">
              Tinggal {status.stock} lagi
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
