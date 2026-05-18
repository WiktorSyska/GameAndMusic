package org.example.gameandmusic.REST;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Base64;
import java.util.UUID;

public class ImageController {

    public static void main(String[] args) {
        String imageUrl = "https://www.purepc.pl//image//news//2023//12//06_gta_6_moze_na_premiere_zaoferowac_ray_tracing_mnostwo_ciekawostek_z_pierwszego_trailera_gry_od_rockstar_games_0_b.jpg";

        downloadAndSaveImage(imageUrl);
    }

    public static String downloadAndSaveImage(String imageUrl) {
        try {
            String destinationDirectory = "src/main/resources/static/img";

            InputStream in;
            String extension = ".jpg";

            if (imageUrl.startsWith("data:image/")) {
                String meta = imageUrl.substring(imageUrl.indexOf("/") + 1, imageUrl.indexOf(";"));
                if (meta.equals("png")) extension = ".png";
                else if (meta.equals("gif")) extension = ".gif";
                else if (meta.equals("webp")) extension = ".webp";

                String base64Data = imageUrl.substring(imageUrl.indexOf(",") + 1);
                byte[] decoded = Base64.getDecoder().decode(base64Data);
                in = new ByteArrayInputStream(decoded);
            } else {
                URL url = new URL(imageUrl);
                in = url.openStream();
            }

            try (in) {
                String fileName = UUID.randomUUID().toString() + extension;
                Path destinationPath = Paths.get(destinationDirectory, fileName);

                while (Files.exists(destinationPath)) {
                    fileName = UUID.randomUUID().toString() + extension;
                    destinationPath = Paths.get(destinationDirectory, fileName);
                }

                Files.copy(in, destinationPath, StandardCopyOption.REPLACE_EXISTING);

                String relativePath = getRelativePath(destinationPath, Paths.get("src/main/resources/static"));
                return relativePath;
            }
        } catch (IOException e) {
            System.err.println("Wystąpił błąd podczas pobierania i zapisywania zdjęcia: " + e.getMessage());
        }
        return "img/plyta-cd.jpg";
    }

    private static String generateRandomFileName() {
        return UUID.randomUUID().toString() + ".jpg";
    }

    private static String getRelativePath(Path targetPath, Path basePath) {
        return basePath.relativize(targetPath).toString().replace('\\', '/');
    }
}
