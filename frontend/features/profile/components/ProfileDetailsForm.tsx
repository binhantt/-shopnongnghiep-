"use client";

import { useEffect, useMemo, useState } from "react";
import type { Profile } from "../types";
import { useProfileStore } from "../store";

interface ProvinceOption {
  code: number;
  name: string;
}

interface DistrictOption {
  code: number;
  name: string;
}

interface WardOption {
  code: number;
  name: string;
}

interface ProvinceDetail extends ProvinceOption {
  districts: DistrictOption[];
}

interface DistrictDetail extends DistrictOption {
  wards: WardOption[];
}

const PROVINCES_API_BASE = "https://provinces.open-api.vn/api/v1";

function normalizeLocationName(value?: string): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/^(tinh|thanh pho|quan|huyen|thi xa|phuong|xa|thi tran)\s+/u, "")
    .trim();
}

function findByName<T extends { name: string }>(items: T[], value: string): T | undefined {
  const normalizedValue = normalizeLocationName(value);

  return items.find((item) => normalizeLocationName(item.name) === normalizedValue);
}

export function ProfileDetailsForm({
  profile,
}: Readonly<{ profile: Profile }>) {
  const { isLoading, message, updateProfile } = useProfileStore();
  const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
  const [districts, setDistricts] = useState<DistrictOption[]>([]);
  const [wards, setWards] = useState<WardOption[]>([]);
  const [provinceName, setProvinceName] = useState(profile.attributes.province ?? "");
  const [districtName, setDistrictName] = useState(profile.attributes.district ?? "");
  const [wardName, setWardName] = useState(profile.attributes.ward ?? "");
  const [locationMessage, setLocationMessage] = useState("");
  const identityFields = [
    ["Họ và tên", "fullName", profile.fullName],
    ["Email", "email", profile.email],
    ["Số điện thoại", "phone", profile.attributes.phone ?? ""],
  ];
  const selectedProvince = useMemo(
    () => findByName(provinces, provinceName),
    [provinceName, provinces],
  );
  const selectedDistrict = useMemo(
    () => findByName(districts, districtName),
    [districtName, districts],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadProvinces() {
      try {
        const response = await fetch(`${PROVINCES_API_BASE}/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Không tải được tỉnh thành");
        }

        const data = (await response.json()) as ProvinceOption[];
        setProvinces(data);
        setLocationMessage("");
      } catch (error) {
        if (!controller.signal.aborted) {
          setLocationMessage(
            error instanceof Error ? error.message : "Không tải được địa chỉ",
          );
        }
      }
    }

    void loadProvinces();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDistricts() {
      if (!selectedProvince) {
        setDistricts([]);
        setWards([]);
        return;
      }

      try {
        const response = await fetch(
          `${PROVINCES_API_BASE}/p/${selectedProvince.code}?depth=2`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Không tải được quận/huyện");
        }

        const data = (await response.json()) as ProvinceDetail;
        setDistricts(data.districts ?? []);
        setLocationMessage("");
      } catch (error) {
        if (!controller.signal.aborted) {
          setLocationMessage(
            error instanceof Error ? error.message : "Không tải được quận/huyện",
          );
        }
      }
    }

    void loadDistricts();

    return () => controller.abort();
  }, [selectedProvince]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWards() {
      if (!selectedDistrict) {
        setWards([]);
        return;
      }

      try {
        const response = await fetch(
          `${PROVINCES_API_BASE}/d/${selectedDistrict.code}?depth=2`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Không tải được phường/xã");
        }

        const data = (await response.json()) as DistrictDetail;
        setWards(data.wards ?? []);
        setLocationMessage("");
      } catch (error) {
        if (!controller.signal.aborted) {
          setLocationMessage(
            error instanceof Error ? error.message : "Không tải được phường/xã",
          );
        }
      }
    }

    void loadWards();

    return () => controller.abort();
  }, [selectedDistrict]);

  async function submit(formData: FormData) {
    await updateProfile({
      email: String(formData.get("email") ?? ""),
      fullName: String(formData.get("fullName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      shippingAddress: String(formData.get("shippingAddress") ?? ""),
      ward: String(formData.get("ward") ?? ""),
      district: String(formData.get("district") ?? ""),
      province: String(formData.get("province") ?? ""),
    });
  }

  return (
    <form
      action={submit}
      className="bg-white border border-gray-200 rounded-xl"
    >
      <div className="flex flex-col gap-3 bg-green-50 p-5 sm:flex-row sm:items-center sm:justify-between rounded-t-xl">
        <div>
          <p className="text-sm font-semibold uppercase text-green-600">
            Chi tiết cá nhân
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-gray-900">Thông tin giao hàng</h2>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Thông tin này được dùng để liên hệ và tạo đơn hàng nhanh hơn.
          </p>
        </div>
        <button
          className="inline-flex h-11 min-w-32 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
          disabled={isLoading}
        >
          {isLoading ? "Đang lưu" : "Lưu thay đổi"}
        </button>
      </div>

      <div className="grid gap-6 p-5">
        <fieldset className="grid gap-4 border-0 border-b border-gray-200 p-0 pb-6 sm:grid-cols-3">
          <legend className="mb-3 text-sm font-semibold text-gray-900">
            Thông tin liên hệ
          </legend>
          {identityFields.map(([label, name, value]) => (
            <label className="block" key={name}>
              <span className="text-sm font-medium text-gray-600">{label}</span>
              <input
                className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 placeholder:text-gray-400"
                defaultValue={value}
                name={name}
              />
            </label>
          ))}
        </fieldset>

        <fieldset className="grid gap-4 border-0 p-0 sm:grid-cols-2">
          <legend className="mb-3 text-sm font-semibold text-gray-900">
            Địa chỉ nhận hàng
          </legend>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-gray-600">Địa chỉ giao hàng</span>
            <input
              className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 placeholder:text-gray-400"
              defaultValue={profile.attributes.shippingAddress ?? ""}
              name="shippingAddress"
              placeholder="Số nhà, tên đường"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-600">Tỉnh/Thành phố</span>
            <select
              className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30"
              name="province"
              onChange={(event) => {
                setProvinceName(event.target.value);
                setDistrictName("");
                setWardName("");
              }}
              value={provinceName}
            >
              <option value="">Chọn tỉnh/thành phố</option>
              {provinceName && !selectedProvince ? (
                <option value={provinceName}>{provinceName}</option>
              ) : null}
              {provinces.map((province) => (
                <option key={province.code} value={province.name}>
                  {province.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-600">Quận/Huyện</span>
            <select
              className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 disabled:opacity-50"
              disabled={!selectedProvince}
              name="district"
              onChange={(event) => {
                setDistrictName(event.target.value);
                setWardName("");
              }}
              value={districtName}
            >
              <option value="">Chọn quận/huyện</option>
              {districtName && !selectedDistrict ? (
                <option value={districtName}>{districtName}</option>
              ) : null}
              {districts.map((district) => (
                <option key={district.code} value={district.name}>
                  {district.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-gray-600">Phường/Xã</span>
            <select
              className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 disabled:opacity-50"
              disabled={!selectedDistrict}
              name="ward"
              onChange={(event) => setWardName(event.target.value)}
              value={wardName}
            >
              <option value="">Chọn phường/xã</option>
              {wardName && !findByName(wards, wardName) ? (
                <option value={wardName}>{wardName}</option>
              ) : null}
              {wards.map((ward) => (
                <option key={ward.code} value={ward.name}>
                  {ward.name}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
      </div>
      {locationMessage ? (
        <p className="mx-5 mb-5 rounded-lg bg-amber-900/30 px-3 py-2 text-sm font-medium text-amber-400">
          {locationMessage}
        </p>
      ) : null}
      {message ? (
        <p className="mx-5 mb-5 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-600">
          {message}
        </p>
      ) : null}
    </form>
  );
}
