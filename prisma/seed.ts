import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_THEME_BY_SLUG } from "../types/wedding";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Seed 3 default templates
  const templates = [
    {
      slug: "modern-minimal",
      name: "Modern Minimal",
      description:
        "Phong cách tối giản hiện đại với bố cục thoáng, đường kẻ tinh tế và typography sang trọng.",
      category: "Hiện đại",
      thumbnailUrl: "/templates/modern-minimal.svg",
      defaultTheme: DEFAULT_THEME_BY_SLUG["modern-minimal"],
      isActive: true,
      isPremium: false,
      order: 1,
    },
    {
      slug: "classic-red",
      name: "Classic Red Traditional",
      description:
        "Đậm nét truyền thống Việt Nam với sắc đỏ son, họa tiết Song Hỷ và viền vàng kim trang trọng.",
      category: "Truyền thống",
      thumbnailUrl: "/templates/classic-red.svg",
      defaultTheme: DEFAULT_THEME_BY_SLUG["classic-red"],
      isActive: true,
      isPremium: false,
      order: 2,
    },
    {
      slug: "romantic-floral",
      name: "Romantic Floral",
      description:
        "Ngọt ngào lãng mạn với gam màu pastel dịu nhẹ, khung hoa lá mềm mại và hiệu ứng cánh hoa rơi.",
      category: "Lãng mạn",
      thumbnailUrl: "/templates/romantic-floral.svg",
      defaultTheme: DEFAULT_THEME_BY_SLUG["romantic-floral"],
      isActive: true,
      isPremium: false,
      order: 3,
    },
  ];

  for (const tpl of templates) {
    await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: {
        name: tpl.name,
        description: tpl.description,
        category: tpl.category,
        defaultTheme: tpl.defaultTheme as unknown as object,
        order: tpl.order,
      },
      create: {
        ...tpl,
        defaultTheme: tpl.defaultTheme as unknown as object,
      },
    });
  }

  // 2. Seed sample SystemMusic tracks (royalty-free / placeholders ready for admin replacement)
  const existingMusicCount = await prisma.systemMusic.count();
  if (existingMusicCount === 0) {
    await prisma.systemMusic.createMany({
      data: [
        {
          title: "Beautiful In White (Piano Acoustic)",
          artist: "Wedding Piano Studio",
          url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3",
          duration: 214,
          category: "Lãng mạn",
          isActive: true,
          order: 1,
        },
        {
          title: "A Thousand Years (Instrumental)",
          artist: "Romantic Strings",
          url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946bc52303.mp3",
          duration: 245,
          category: "Không lời",
          isActive: true,
          order: 2,
        },
        {
          title: "Ngày Chung Đôi (Soft Guitar)",
          artist: "Acoustic Vietnam",
          url: "https://cdn.pixabay.com/download/audio/2023/02/28/audio_550d815fa5.mp3",
          duration: 198,
          category: "Vui tươi",
          isActive: true,
          order: 3,
        },
      ],
    });
  }

  // 3. Seed sample SystemWish suggestions
  const existingWishCount = await prisma.systemWish.count();
  if (existingWishCount === 0) {
    await prisma.systemWish.createMany({
      data: [
        {
          content: "Chúc hai bạn trăm năm hạnh phúc, sớm đón tin vui nhé! 💕",
          category: "Thân mật",
          isActive: true,
          order: 1,
        },
        {
          content: "Chúc mừng hạnh phúc cô dâu & chú rể, mãi yêu thương như ngày đầu!",
          category: "Trang trọng",
          isActive: true,
          order: 2,
        },
        {
          content: "Chúc đôi uyên ương đầu bạc răng long, vạn sự như ý!",
          category: "Truyền thống",
          isActive: true,
          order: 3,
        },
        {
          content: "Happy Wedding! Mong hai bạn luôn bình an và rạng rỡ bên nhau.",
          category: "Hiện đại",
          isActive: true,
          order: 4,
        },
        {
          content: "Chúc tổ ấm mới luôn ngập tràn tiếng cười và yêu thương! 🥂",
          category: "Bạn bè",
          isActive: true,
          order: 5,
        },
        {
          content: "Trăm năm tình viên mãn, bạc đầu nghĩa phu thê!",
          category: "Truyền thống",
          isActive: true,
          order: 6,
        },
      ],
    });
  }

  // 4. Seed default Admin account for local dev
  const adminEmail = "admin@thiepcuoi.vn";
  const adminPasswordHash = await bcrypt.hash("Admin@123456", 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Super Admin",
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
