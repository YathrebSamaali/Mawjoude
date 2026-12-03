package com.reco.productrecommendation.modules.product.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Iterator;

@Service
public class FileStorageService {
    private static final Logger logger = LoggerFactory.getLogger(FileStorageService.class);

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public String storeProductImage(MultipartFile file, Long productId) throws IOException {
        logger.info("storeProductImage: productId={}, originalFilename={}, size={}, contentType={}",
                productId,
                file == null ? null : file.getOriginalFilename(),
                file == null ? 0 : file.getSize(),
                file == null ? null : file.getContentType());

        if (file == null || file.isEmpty()) {
            logger.error("storeProductImage failed: file is null or empty");
            throw new IOException("Fichier image manquant");
        }

        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String ext = "jpg";
        if (original != null && original.contains(".")) {
            String candidate = original.substring(original.lastIndexOf('.') + 1).toLowerCase();
            if (!candidate.isBlank()) {
                ext = candidate;
            }
        }
        String baseName = String.valueOf(System.currentTimeMillis());

        Path productDir = Paths.get(uploadDir, "products", String.valueOf(productId));
        Files.createDirectories(productDir);
        logger.info("storeProductImage: uploadDir={}, productDir={}", uploadDir, productDir.toAbsolutePath());

        String filename = baseName + "." + ext;
        Path target = productDir.resolve(filename);

        BufferedImage src = ImageIO.read(file.getInputStream());
        if (src == null) {
            logger.error("storeProductImage failed: invalid image content, fileName={}", original);
            throw new IOException("Le fichier uploadé n'est pas une image valide ou le format n'est pas supporté.");
        }

        logger.info("storeProductImage: original image width={}, height={}", src.getWidth(), src.getHeight());

        int maxWidth = 1600;
        BufferedImage resized = src;
        if (src.getWidth() > maxWidth) {
            int newH = (int) ((double) src.getHeight() * ((double) maxWidth / src.getWidth()));
            Image tmp = src.getScaledInstance(maxWidth, newH, Image.SCALE_SMOOTH);
            BufferedImage buffered = new BufferedImage(maxWidth, newH, BufferedImage.TYPE_INT_RGB);
            Graphics2D g2d = buffered.createGraphics();
            g2d.setComposite(AlphaComposite.Src);
            g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g2d.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g2d.drawImage(tmp, 0, 0, null);
            g2d.dispose();
            resized = buffered;
            logger.info("storeProductImage: resized image width={}, height={}", resized.getWidth(), resized.getHeight());
        }

        try (OutputStream os = new FileOutputStream(target.toFile());
             ImageOutputStream ios = ImageIO.createImageOutputStream(os)) {
            Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName(ext);
            if (!writers.hasNext()) {
                logger.warn("storeProductImage: no writer for extension {}, falling back to jpg", ext);
                ImageIO.write(resized, "jpg", target.toFile());
                filename = baseName + ".jpg";
                target = productDir.resolve(filename);
            } else {
                ImageWriter writer = writers.next();
                ImageWriteParam param = writer.getDefaultWriteParam();
                if (param.canWriteCompressed()) {
                    param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                    param.setCompressionQuality(0.8f);
                }
                writer.setOutput(ios);
                writer.write(null, new IIOImage(resized, null, null), param);
                writer.dispose();
            }
        } catch (IOException e) {
            logger.error("storeProductImage failed while writing file to disk: target={}, message={}", target.toAbsolutePath(), e.getMessage(), e);
            throw e;
        }

        String urlPath = "/uploads/products/" + productId + "/" + filename;
        logger.info("storeProductImage completed: urlPath={}", urlPath);
        return urlPath;
    }

    public String storeCategoryImage(MultipartFile file, String categorySlug) throws IOException {
        logger.info("storeCategoryImage: categorySlug={}, originalFilename={}, size={}, contentType={}",
                categorySlug,
                file == null ? null : file.getOriginalFilename(),
                file == null ? 0 : file.getSize(),
                file == null ? null : file.getContentType());

        if (file == null || file.isEmpty()) {
            logger.error("storeCategoryImage failed: file is null or empty");
            throw new IOException("Fichier image manquant");
        }

        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String ext = "jpg";
        if (original != null && original.contains(".")) {
            String candidate = original.substring(original.lastIndexOf('.') + 1).toLowerCase();
            if (!candidate.isBlank()) {
                ext = candidate;
            }
        }

        String safeSlug = StringUtils.hasText(categorySlug)
                ? categorySlug.replaceAll("[^a-zA-Z0-9-_]", "-")
                : "category";

        Path categoryDir = Paths.get(uploadDir, "categories", safeSlug);
        Files.createDirectories(categoryDir);

        String filename = String.valueOf(System.currentTimeMillis()) + "." + ext;
        Path target = categoryDir.resolve(filename);

        BufferedImage src = ImageIO.read(file.getInputStream());
        if (src == null) {
            logger.error("storeCategoryImage failed: invalid image content, fileName={}", original);
            throw new IOException("Le fichier uploadé n'est pas une image valide ou le format n'est pas supporté.");
        }

        int maxWidth = 1200;
        BufferedImage resized = src;
        if (src.getWidth() > maxWidth) {
            int newH = (int) ((double) src.getHeight() * ((double) maxWidth / src.getWidth()));
            Image tmp = src.getScaledInstance(maxWidth, newH, Image.SCALE_SMOOTH);
            BufferedImage buffered = new BufferedImage(maxWidth, newH, BufferedImage.TYPE_INT_RGB);
            Graphics2D g2d = buffered.createGraphics();
            g2d.setComposite(AlphaComposite.Src);
            g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g2d.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g2d.drawImage(tmp, 0, 0, null);
            g2d.dispose();
            resized = buffered;
        }

        try (OutputStream os = new FileOutputStream(target.toFile());
             ImageOutputStream ios = ImageIO.createImageOutputStream(os)) {
            Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName(ext);
            if (!writers.hasNext()) {
                logger.warn("storeCategoryImage: no writer for extension {}, falling back to jpg", ext);
                ImageIO.write(resized, "jpg", target.toFile());
                filename = filename.replaceFirst("\\.[^.]+$", ".jpg");
                target = categoryDir.resolve(filename);
            } else {
                ImageWriter writer = writers.next();
                ImageWriteParam param = writer.getDefaultWriteParam();
                if (param.canWriteCompressed()) {
                    param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                    param.setCompressionQuality(0.8f);
                }
                writer.setOutput(ios);
                writer.write(null, new IIOImage(resized, null, null), param);
                writer.dispose();
            }
        } catch (IOException e) {
            logger.error("storeCategoryImage failed while writing file to disk: target={}, message={}", target.toAbsolutePath(), e.getMessage(), e);
            throw e;
        }

        String urlPath = "/uploads/categories/" + safeSlug + "/" + filename;
        logger.info("storeCategoryImage completed: urlPath={}", urlPath);
        return urlPath;
    }
}
