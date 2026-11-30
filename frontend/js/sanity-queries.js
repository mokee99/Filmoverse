// TITLE QUERY

export const TITLE_QUERY = `
    *[_type == "movie" && slug.current == $slug][0] {
        _id,
        name,
        slug,
        contentType,
        summary,
        genres,
        year,
        runtime,
        episodes,
        imdbRating,
        trailerUrl,
        paragraphOne,
        paragraphTwo,
        paragraphThree,
        credits,
        "heroUrl": heroImage.asset->url + "?w=1920&auto=format&q=80"
    }
`;


// ARTICLE QUERY

export const ARTICLE_QUERY = `
    *[_type == "blogPost" && slug.current == $slug][0] {
        _id,
        title,
        slug,
        summarySlider,
        readingTime,
        genres,

        introHeading,
        introParagraph,

        "heroDesktop": heroImage.asset->url,
        "heroTablet": heroImageTablet.asset->url,
        "heroMobile": heroImageMobile.asset->url,

        sectionOneHeadingOne,
        sectionOneParagraphOne,
        sectionOneHeadingTwo,
        sectionOneParagraphTwo,
        "sectionOneImageUrl": sectionOneImage.asset->url,

        sectionTwoHeadingOne,
        sectionTwoParagraphOne,
        sectionTwoHeadingTwo,
        sectionTwoParagraphTwo,
        "sectionTwoImageUrl": sectionTwoImage.asset->url,

        sectionThreeHeadingOne,
        sectionThreeParagraphOne,
        sectionThreeHeadingTwo,
        sectionThreeParagraphTwo,
        "sectionThreeImageUrl": sectionThreeImage.asset->url
    }
`;