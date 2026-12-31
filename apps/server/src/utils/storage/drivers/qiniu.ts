import { z } from "zod";
import type { StorageDriver } from "@toonflow/file";
import { createS3Storage } from "@toonflow/file/s3";

// 区域照七牛云 Kodo 的 AWS S3 兼容服务域名表（developer.qiniu.com，2026-01-01 读取）：
// 访问地址都是 s3-<区域>.qiniucs.com。七牛同时支持 path-style 与 virtual-host 两种寻址，
// 这里用 path-style（桶名放在路径里），与 rclone 等工具的七牛默认配置一致。
const regions = [
  ["华东-浙江", "cn-east-1"], ["华东-浙江2", "cn-east-2"], ["华北-河北", "cn-north-1"],
  ["华南-广东", "cn-south-1"], ["西北-陕西1", "cn-northwest-1"], ["北美-洛杉矶", "us-north-1"],
  ["亚太-新加坡", "ap-southeast-1"], ["亚太-河内", "ap-southeast-2"], ["亚太-胡志明", "ap-southeast-3"],
  ["亚太-首尔", "ap-northeast-1"],
] as const;
const regionIds = regions.map(row => row[1]) as [string, ...string[]];

const required = (message: string) => [{ required: true, message, trigger: "blur" }];
const filled = (message: string, max: number) => z.string({ error: message }).trim().min(1, message).max(max);
const configSchema = z.strictObject({
  region: z.enum(regionIds, { error: "请选择区域" }),
  // 七牛空间名规则：3 到 63 个字符，小写字母、数字和短横线，以字母或数字开头和结尾。
  bucket: filled("请填写空间名称", 63).refine(value => /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(value), "空间名称由 3 到 63 个小写字母、数字和短横线组成"),
  accessKeyId: filled("请填写 AccessKey", 512),
  secretAccessKey: z.string({ error: "请填写 SecretKey" }).min(1, "请填写 SecretKey").max(512),
  prefix: z.string().trim().max(512).optional(),
});

// 内置驱动：七牛云对象存储 Kodo，走它的 AWS S3 兼容接口（签名第 4 版）。
const driver: StorageDriver = {
  name: "qiniu",
  displayName: "七牛云 Kodo",
  version: "1.0.0",
  description: "七牛云对象存储 Kodo（S3 兼容接口）。选择空间所在的区域，填写空间名称和密钥管理里的 AccessKey / SecretKey。项目文件会存进这个空间，建议用私有空间。",
  configRules: [
    {
      type: "select", field: "region", title: "区域", value: "cn-south-1", options: regions.map(([label, value]) => ({ label: `${label} · ${value}`, value })),
      props: { filterable: true, placeholder: "空间所在的区域" }, validate: required("请选择区域"),
    },
    { type: "input", field: "bucket", title: "空间名称", value: "", props: { maxlength: 63 }, validate: required("请填写空间名称") },
    { type: "input", field: "accessKeyId", title: "AccessKey", value: "", props: { maxlength: 512 }, validate: required("请填写 AccessKey") },
    { type: "input", field: "secretAccessKey", title: "SecretKey", value: "", props: { type: "password", showPassword: true, maxlength: 512, autocomplete: "new-password" }, validate: required("请填写 SecretKey") },
    { type: "input", field: "prefix", title: "目录前缀（可选）", value: "", props: { placeholder: "空间里的一个目录，留空则放在根下", maxlength: 512 } },
  ],
  validateConfig(config) {
    const checked = configSchema.safeParse(config);
    if (!checked.success) throw new Error(checked.error.issues[0]?.message ?? "文件存储配置无效");
    const { prefix, ...rest } = checked.data;
    return { ...rest, ...(prefix ? { prefix } : {}) };
  },
  createStorage(config) {
    const { region, bucket, ...rest } = configSchema.parse(config);
    return createS3Storage({ ...rest, region, bucket, endpoint: `https://s3-${region}.qiniucs.com`, virtualHostedStyle: false });
  },
  migrationRoot(config) { return `${String(config.bucket)}/${String(config.prefix ?? "")}`; },
  describe(config) {
    const region = regions.find(item => item[1] === config.region);
    return `${String(config.bucket)} · ${region?.[0] ?? String(config.region)}`;
  },
};

export default driver;
